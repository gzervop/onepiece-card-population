// OPGrails marketplace API (Cloudflare Worker).
//
// Public:  GET  /api/listings?card=<id>   live listings for one card (public fields only)
//          POST /api/listings             a seller submits a listing (multipart form, Turnstile checked)
//          GET  /api/confirm?token=...    the link in the seller's email; moves the listing to review
//          GET  /photos/<key>             photo of a live listing
//          POST /api/inquiries            a buyer asks for a quote on a live listing (Turnstile checked)
//          GET|POST /reply?t=...          private reply page linked from emails sent in the control panel
// Admin:   /admin/...                     control panel and its API, behind Cloudflare Access
// Cron:    daily clean-up (expiry, unconfirmed listings, old contact details)
import ADMIN_HTML from './admin.html'

export interface Env {
  DB: D1Database
  PHOTOS: R2Bucket
  SITE_URL: string
  ALLOWED_ORIGINS: string
  ADMIN_EMAILS: string
  ALERT_EMAIL: string
  MAIL_FROM: string
  ACCESS_TEAM_DOMAIN: string
  ACCESS_AUD: string
  LISTING_DAYS: string
  TURNSTILE_SECRET: string
  RESEND_API_KEY?: string
  IP_SALT?: string
}

const STATUSES = ['unverified', 'pending', 'live', 'sold', 'expired', 'rejected', 'removed'] as const
type Status = (typeof STATUSES)[number]
const CURRENCIES = ['EUR', 'USD', 'GBP']
const GRADERS = ['PSA', 'BGS', 'CGC', 'ARS', 'SGC', 'Other']
const PHOTO_TYPES: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' }
const MAX_PHOTO = 5 * 1024 * 1024
const OPEN_PER_EMAIL = 3
const SUBMITS_PER_HOUR = 5
const QUOTES_PER_HOUR = 8
const INQUIRY_STATUSES = ['new', 'replied', 'closed', 'spam']
/** Contact details are wiped this many days after a listing closes. */
const KEEP_DAYS = 183
/** A "Reply here" link works this long, for this many replies. */
const REPLY_DAYS = 90
const REPLIES_PER_LINK = 10

// ---------- small helpers ----------

const now = () => new Date().toISOString()
const addDays = (iso: string, d: number) => new Date(Date.parse(iso) + d * 864e5).toISOString()
const randomId = (bytes = 12) => [...crypto.getRandomValues(new Uint8Array(bytes))].map(b => b.toString(16).padStart(2, '0')).join('')
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const clean = (v: string | File | null, max: number) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''
const cleanText = (v: string | File | null, max: number) => typeof v === 'string' ? v.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max) : ''
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
/** Public text may not carry links or contact details: buyers reach sellers only through us. */
const hasContact = (s: string) => /(https?:\/\/|www\.|\b[\w.-]+\.(com|net|org|gr|io|me|shop|store)\b|@\w|\b(whats ?app|telegram|insta(gram)?|discord|viber|signal)\b)/i.test(s) || /(\d[\s().-]*){7,}/.test(s)

async function sha256(s: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('')
}
const ipHash = async (req: Request, env: Env) => sha256(`${env.IP_SALT ?? 'opgrails'}:${req.headers.get('CF-Connecting-IP') ?? 'local'}`)

function cors(req: Request, env: Env): Record<string, string> {
  const origin = req.headers.get('Origin')
  const ok = origin && env.ALLOWED_ORIGINS.split(',').map(s => s.trim()).includes(origin)
  return ok ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' } : { 'Vary': 'Origin' }
}
const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } })
const page = (title: string, body: string, status = 200) => new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} · OPGrails</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 20px;color:#1d2330}a{color:#b8860b}</style></head><body><h1>${esc(title)}</h1>${body}</body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } })

// ---------- outside services ----------

async function turnstileOk(token: string, req: Request, env: Env) {
  if (!token || !env.TURNSTILE_SECRET) return false
  // Cloudflare's published test secret always passes: skip the call (local testing).
  if (env.TURNSTILE_SECRET === '1x0000000000000000000000000000000AA') return true
  const form = new FormData()
  form.append('secret', env.TURNSTILE_SECRET)
  form.append('response', token)
  const ip = req.headers.get('CF-Connecting-IP')
  if (ip) form.append('remoteip', ip)
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })
  const out = await r.json<{ success: boolean }>()
  return out.success === true
}

/** Sends an email through Resend; without an API key (local testing) it only logs it. */
async function sendMail(env: Env, to: string, subject: string, html: string, replyTo?: string): Promise<boolean> {
  if (!env.RESEND_API_KEY) { console.log(`[mail] to=${to} subject=${subject}\n${html}`); return true }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  })
  if (!r.ok) console.error(`[mail] failed ${r.status}: ${await r.text()}`)
  return r.ok
}

interface CardInfo { id: string; label: string; image: string; url: string }
/** The site's card list (written at build time), cached for an hour. Null when it can't be read. */
async function cardList(env: Env): Promise<Map<string, CardInfo> | null> {
  try {
    const r = await fetch(new URL('market-cards.json', env.SITE_URL.replace(/\/?$/, '/')), { cf: { cacheTtl: 3600, cacheEverything: true } })
    if (!r.ok) return null
    return new Map((await r.json<CardInfo[]>()).map(c => [c.id, c]))
  } catch { return null }
}

// ---------- admin login (Cloudflare Access) ----------

const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0))
let certs: { at: number; keys: (JsonWebKey & { kid: string })[] } | null = null

/** The signed-in admin's email, or null. Checks the token Cloudflare Access puts on every request. */
async function adminEmail(req: Request, env: Env): Promise<string | null> {
  const allowed = env.ADMIN_EMAILS.split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) {
    // Not set up yet: only allow local testing (wrangler dev).
    const host = new URL(req.url).hostname
    return host === 'localhost' || host === '127.0.0.1' ? allowed[0] ?? 'dev@localhost' : null
  }
  const token = req.headers.get('Cf-Access-Jwt-Assertion') ?? req.headers.get('Cookie')?.match(/CF_Authorization=([^;]+)/)?.[1]
  if (!token) return null
  const [h, p, s] = token.split('.')
  if (!h || !p || !s) return null
  try {
    const header = JSON.parse(new TextDecoder().decode(b64url(h)))
    const claims = JSON.parse(new TextDecoder().decode(b64url(p)))
    if (!certs || Date.now() - certs.at > 3600e3) {
      const r = await fetch(`https://${env.ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`)
      certs = { at: Date.now(), keys: (await r.json<{ keys: (JsonWebKey & { kid: string })[] }>()).keys }
    }
    const jwk = certs.keys.find(k => k.kid === header.kid)
    if (!jwk || header.alg !== 'RS256') return null
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'])
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(s), new TextEncoder().encode(`${h}.${p}`))
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud]
    if (!ok || !aud.includes(env.ACCESS_AUD) || claims.exp * 1000 < Date.now() || claims.iss !== `https://${env.ACCESS_TEAM_DOMAIN}`) return null
    const email = String(claims.email ?? '').toLowerCase()
    return allowed.includes(email) ? email : null
  } catch { return null }
}

// ---------- public API ----------

interface ListingRow {
  id: string; card_id: string; photo_key: string; description: string; condition: string; grader: string | null; grade: string | null
  price_cents: number | null; currency: string; seller_name: string; seller_email: string; seller_phone: string | null
  private_comments: string | null; admin_notes: string | null; status: Status; created_at: string; confirmed_at: string | null
  approved_at: string | null; expires_at: string | null; reject_reason: string | null; ip_hash: string | null; confirm_token: string | null
}
const publicListing = (r: ListingRow, base: string) => ({
  id: r.id, cardId: r.card_id, photo: `${base}/photos/${r.photo_key}`, description: r.description, condition: r.condition,
  grader: r.grader, grade: r.grade, price: r.price_cents === null ? null : r.price_cents / 100, currency: r.currency,
  seller: r.seller_name, listedAt: r.approved_at,
})

async function listForCard(req: Request, env: Env) {
  const url = new URL(req.url)
  const card = url.searchParams.get('card') ?? ''
  if (!/^[\w.-]{1,80}$/.test(card)) return json({ error: 'Unknown card' }, 400, cors(req, env))
  const { results } = await env.DB.prepare(`SELECT * FROM listings WHERE card_id = ? AND status = 'live' ORDER BY approved_at DESC LIMIT 50`).bind(card).all<ListingRow>()
  return json({ listings: results.map(r => publicListing(r, url.origin)) }, 200, { ...cors(req, env), 'Cache-Control': 'public, max-age=60' })
}

async function submitListing(req: Request, env: Env, ctx: ExecutionContext) {
  const h = cors(req, env)
  const bad = (error: string, status = 400) => json({ error }, status, h)
  if (!h['Access-Control-Allow-Origin']) return bad('Not allowed from this site', 403)
  let form: FormData
  try { form = await req.formData() } catch { return bad('Could not read the form') }
  if (!(await turnstileOk(clean(form.get('cf-turnstile-response'), 2048), req, env))) return bad('The spam check failed. Please try again.')

  const ip = await ipHash(req, env)
  const cardId = clean(form.get('cardId'), 80)
  const description = cleanText(form.get('description'), 280)
  const condition = clean(form.get('condition'), 10) === 'graded' ? 'graded' : 'raw'
  const grader = condition === 'graded' ? clean(form.get('grader'), 20) : ''
  const grade = condition === 'graded' ? clean(form.get('grade'), 10) : ''
  const priceRaw = clean(form.get('price'), 12).replace(',', '.')
  const currency = clean(form.get('currency'), 3).toUpperCase() || 'EUR'
  const sellerName = clean(form.get('name'), 40)
  const email = clean(form.get('email'), 120).toLowerCase()
  const phone = clean(form.get('phone'), 30)
  const comments = cleanText(form.get('comments'), 1000)
  const photo = form.get('photo')

  if (!/^[\w.-]{1,80}$/.test(cardId)) return bad('Unknown card')
  const cards = await cardList(env)
  if (cards && !cards.has(cardId)) return bad('Unknown card')
  if (description.length < 10) return bad('Please describe the card in a few words (at least 10 characters).')
  if (hasContact(description) || hasContact(sellerName)) return bad('Please leave links, emails and phone numbers out of the public text. Put them in the private fields instead.')
  if (condition === 'graded' && (!GRADERS.includes(grader) || !/^[\w. +-]{1,10}$/.test(grade))) return bad('Please pick the grading company and grade.')
  const price = priceRaw ? Number(priceRaw) : null
  if (price !== null && (!Number.isFinite(price) || price <= 0 || price > 10_000_000)) return bad('Please enter a price as a number, or leave it empty for “Price on request”.')
  if (!CURRENCIES.includes(currency)) return bad('Unknown currency')
  if (sellerName.length < 2) return bad('Please enter a name or nickname to show on the listing.')
  if (!EMAIL_RE.test(email)) return bad('Please enter a valid email address.')
  if (phone && !/^[+\d][\d\s().-]{5,28}$/.test(phone)) return bad('Please enter a valid phone number, or leave it empty.')
  if (form.get('consent') !== 'yes') return bad('Please accept the terms to list your card.')
  if (!(photo instanceof File) || !PHOTO_TYPES[photo.type]) return bad('Please add one photo (JPG, PNG or WebP).')
  if (photo.size > MAX_PHOTO) return bad('The photo is too large (5 MB at most).')

  const blocked = await env.DB.prepare(`SELECT 1 FROM blocked WHERE value IN (?, ?)`).bind(email, ip).first()
  if (blocked) return bad('We can’t take listings from this address. Contact info@opgrails.com if you think this is a mistake.', 403)
  const hourAgo = new Date(Date.now() - 3600e3).toISOString()
  const recent = await env.DB.prepare(`SELECT COUNT(*) AS n FROM listings WHERE ip_hash = ? AND created_at > ?`).bind(ip, hourAgo).first<{ n: number }>()
  if ((recent?.n ?? 0) >= SUBMITS_PER_HOUR) return bad('Too many listings in a short time. Please try again in an hour.', 429)
  const open = await env.DB.prepare(`SELECT COUNT(*) AS n FROM listings WHERE seller_email = ? AND status IN ('unverified', 'pending', 'live')`).bind(email).first<{ n: number }>()
  if ((open?.n ?? 0) >= OPEN_PER_EMAIL) return bad(`You already have ${OPEN_PER_EMAIL} open listings. Wait until one sells or ends, or contact info@opgrails.com.`, 429)

  const id = randomId(8)
  const photoKey = `${randomId(16)}.${PHOTO_TYPES[photo.type]}`
  const token = randomId(24)
  await env.PHOTOS.put(photoKey, photo.stream(), { httpMetadata: { contentType: photo.type } })
  await env.DB.prepare(`INSERT INTO listings (id, card_id, photo_key, description, condition, grader, grade, price_cents, currency, seller_name, seller_email, seller_phone, private_comments, ip_hash, confirm_token, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unverified', ?)`)
    .bind(id, cardId, photoKey, description, condition, grader || null, grade || null, price === null ? null : Math.round(price * 100), currency, sellerName, email, phone || null, comments || null, ip, token, now()).run()

  const card = cards?.get(cardId)
  const link = `${new URL(req.url).origin}/api/confirm?token=${token}`
  ctx.waitUntil(sendMail(env, email, 'Confirm your OPGrails listing',
    `<p>Hi ${esc(sellerName)},</p><p>Thanks for listing <b>${esc(card?.label ?? cardId)}</b> on OPGrails. Please confirm your email so we can review it:</p><p><a href="${link}">Confirm my listing</a></p><p>We check every listing by hand and email you when it goes live. If you didn't do this, ignore this email and the listing is deleted in 2 days.</p><p>OPGrails</p>`))
  return json({ ok: true }, 200, h)
}

async function confirmListing(req: Request, env: Env, ctx: ExecutionContext) {
  const token = new URL(req.url).searchParams.get('token') ?? ''
  if (!/^[0-9a-f]{48}$/.test(token)) return page('Link not valid', '<p>This confirmation link is not valid.</p>', 400)
  const row = await env.DB.prepare(`SELECT * FROM listings WHERE confirm_token = ?`).bind(token).first<ListingRow>()
  if (!row) return page('Link not valid', '<p>This link has expired or was already used. You can list your card again from its page on OPGrails.</p>', 404)
  if (row.status === 'unverified') {
    await env.DB.prepare(`UPDATE listings SET status = 'pending', confirmed_at = ? WHERE id = ?`).bind(now(), row.id).run()
    const card = (await cardList(env))?.get(row.card_id)
    const price = row.price_cents === null ? 'Price on request' : `${(row.price_cents / 100).toLocaleString('en-GB')} ${row.currency}`
    ctx.waitUntil(sendMail(env, env.ALERT_EMAIL, `New listing to review: ${card?.label ?? row.card_id}`,
      `<p><b>${esc(card?.label ?? row.card_id)}</b>, ${esc(price)}, from ${esc(row.seller_name)} (${esc(row.seller_email)}).</p><p>${esc(row.description)}</p><p><a href="${new URL(req.url).origin}/admin/">Open the review queue</a></p>`))
  }
  return page('Thanks, your listing is waiting for review', `<p>We check every listing by hand, usually within a day, and email you when it goes live.</p><p><a href="${esc(env.SITE_URL)}">Back to OPGrails</a></p>`)
}

async function submitInquiry(req: Request, env: Env, ctx: ExecutionContext) {
  const h = cors(req, env)
  const bad = (error: string, status = 400) => json({ error }, status, h)
  if (!h['Access-Control-Allow-Origin']) return bad('Not allowed from this site', 403)
  let form: FormData
  try { form = await req.formData() } catch { return bad('Could not read the form') }
  if (!(await turnstileOk(clean(form.get('cf-turnstile-response'), 2048), req, env))) return bad('The spam check failed. Please try again.')

  const ip = await ipHash(req, env)
  const listingId = clean(form.get('listingId'), 16)
  const name = clean(form.get('name'), 60)
  const email = clean(form.get('email'), 120).toLowerCase()
  const phone = clean(form.get('phone'), 30)
  const message = cleanText(form.get('message'), 1500)
  const offerRaw = clean(form.get('offer'), 12).replace(',', '.')

  if (!/^[0-9a-f]{16}$/.test(listingId)) return bad('Unknown listing')
  const row = await env.DB.prepare(`SELECT * FROM listings WHERE id = ?`).bind(listingId).first<ListingRow>()
  if (!row || row.status !== 'live') return bad('This listing is no longer available.', 404)
  if (name.length < 2) return bad('Please enter your name.')
  if (!EMAIL_RE.test(email)) return bad('Please enter a valid email address.')
  if (phone && !/^[+\d][\d\s().-]{5,28}$/.test(phone)) return bad('Please enter a valid phone number, or leave it empty.')
  if (message.length < 5) return bad('Please write a short message.')
  const offer = offerRaw ? Number(offerRaw) : null
  if (offer !== null && (!Number.isFinite(offer) || offer <= 0 || offer > 10_000_000)) return bad('Please enter your offer as a number, or leave it empty.')

  const blocked = await env.DB.prepare(`SELECT 1 FROM blocked WHERE value IN (?, ?)`).bind(email, ip).first()
  if (blocked) return bad('We can’t take requests from this address. Contact info@opgrails.com if you think this is a mistake.', 403)
  const hourAgo = new Date(Date.now() - 3600e3).toISOString()
  const recent = await env.DB.prepare(`SELECT COUNT(*) AS n FROM inquiries WHERE ip_hash = ? AND created_at > ?`).bind(ip, hourAgo).first<{ n: number }>()
  if ((recent?.n ?? 0) >= QUOTES_PER_HOUR) return bad('Too many requests in a short time. Please try again in an hour.', 429)

  const id = randomId(8)
  await env.DB.prepare(`INSERT INTO inquiries (id, listing_id, buyer_name, buyer_email, buyer_phone, message, offer_cents, status, ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`)
    .bind(id, listingId, name, email, phone || null, message, offer === null ? null : Math.round(offer * 100), ip, now()).run()

  const card = (await cardList(env))?.get(row.card_id)
  const label = card?.label ?? row.card_id
  const price = row.price_cents === null ? 'Price on request' : `${(row.price_cents / 100).toLocaleString('en-GB')} ${row.currency}`
  const offerText = offer === null ? '—' : `${offer.toLocaleString('en-GB')} ${row.currency}`
  const origin = new URL(req.url).origin
  ctx.waitUntil(sendMail(env, env.ALERT_EMAIL, `Quote request: ${label}`,
    `<p><b>${esc(name)}</b> (${esc(email)}${phone ? `, ${esc(phone)}` : ''}) asks about <b>${esc(label)}</b>, listed at ${esc(price)}.</p>
<p>Offer: ${esc(offerText)}</p><p style="white-space:pre-wrap;background:#f6f7f9;padding:8px 10px">${esc(message)}</p>
<p>Seller: ${esc(row.seller_name)} (${esc(row.seller_email)}${row.seller_phone ? `, ${esc(row.seller_phone)}` : ''})</p>
<p>Reply to this email to answer the buyer. <a href="${origin}/admin/#quotes">Open the quotes inbox</a></p>`, email))
  ctx.waitUntil(sendMail(env, email, `We got your request about ${label}`,
    `<p>Hi ${esc(name)},</p><p>Thanks for your interest in <b>${esc(label)}</b>${card ? ` (<a href="${esc(card.url)}">see the card</a>)` : ''}. We'll check with the seller and get back to you, usually within a day or two.</p><p>Your message:</p><p style="white-space:pre-wrap">${esc(message)}</p><p>OPGrails</p>`, env.ALERT_EMAIL))
  return json({ ok: true }, 200, h)
}

interface MessageRow { id: number; inquiry_id: string; to_role: string; to_email: string; subject: string; body: string; created_at: string; reply_token: string | null }

/** The private reply page behind the "Reply here" link in emails sent from the control panel. */
async function replyPage(req: Request, env: Env, ctx: ExecutionContext) {
  const url = new URL(req.url)
  const form = req.method === 'POST' ? await req.formData().catch(() => null) : null
  const token = String(form?.get('t') ?? url.searchParams.get('t') ?? '')
  const gone = () => page('Link not valid', `<p>This reply link has expired or is not valid. You can write to <a href="mailto:${esc(env.ALERT_EMAIL)}">${esc(env.ALERT_EMAIL)}</a> instead.</p>`, 404)
  if (!/^[0-9a-f]{48}$/.test(token)) return gone()
  const m = await env.DB.prepare(`SELECT * FROM messages WHERE reply_token = ? AND direction = 'out'`).bind(token).first<MessageRow>()
  if (!m || m.created_at < addDays(now(), -REPLY_DAYS)) return gone()
  const inq = await env.DB.prepare(`SELECT i.status, l.card_id FROM inquiries i JOIN listings l ON l.id = i.listing_id WHERE i.id = ?`).bind(m.inquiry_id).first<{ status: string; card_id: string }>()
  if (!inq) return gone()
  const label = (await cardList(env))?.get(inq.card_id)?.label ?? inq.card_id
  const quote = `<div style="background:#f6f7f9;border-left:3px solid #b8860b;padding:8px 12px;margin:12px 0;white-space:pre-wrap;font-size:14px">${esc(m.body)}</div>`
  const style = `<style>textarea{width:100%;font:inherit;padding:8px 10px;border:1px solid #ccd;border-radius:6px;box-sizing:border-box}button{font:inherit;font-weight:600;background:#1f7a4d;color:#fff;border:0;border-radius:6px;padding:10px 18px;cursor:pointer;margin-top:10px}.err{color:#b3261e}</style>`
  const formHtml = (err = '', value = '') => `${style}<p>About <b>${esc(label)}</b>. Our message to you:</p>${quote}
<form method="post" action="/reply"><input type="hidden" name="t" value="${token}"><label for="r"><b>Your reply</b></label>
<textarea id="r" name="reply" rows="7" maxlength="3000" required>${esc(value)}</textarea>${err ? `<p class="err">${esc(err)}</p>` : ''}<button>Send reply</button></form>
<p style="color:#5f6675;font-size:13px">Your reply goes only to OPGrails.</p>`
  if (req.method !== 'POST') return page('Reply to OPGrails', formHtml())

  const text = String(form?.get('reply') ?? '').replace(/\r/g, '').trim().slice(0, 3000)
  if (text.length < 2) return page('Reply to OPGrails', formHtml('Please write a reply.', text), 400)
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM messages WHERE reply_token = ? AND direction = 'in'`).bind(token).first<{ n: number }>()
  if ((n?.n ?? 0) >= REPLIES_PER_LINK) return page('Reply to OPGrails', `<p>This link has been used many times already. Please write to <a href="mailto:${esc(env.ALERT_EMAIL)}">${esc(env.ALERT_EMAIL)}</a>.</p>`, 429)
  // Stored as an 'in' message on the same request, addressed by role (who replied) rather than by the link.
  await env.DB.prepare(`INSERT INTO messages (inquiry_id, to_role, to_email, subject, body, admin_email, ok, created_at, direction, reply_token) VALUES (?, ?, ?, ?, ?, '', 1, ?, 'in', NULL)`)
    .bind(m.inquiry_id, m.to_role, m.to_email, `Re: ${m.subject}`, text, now()).run()
  await env.DB.prepare(`INSERT INTO admin_log (admin_email, action, target, detail, created_at) VALUES (?, ?, ?, ?, ?)`).bind(m.to_role, 'reply received', m.inquiry_id, JSON.stringify({ via: m.id }), now()).run()
  if (inq.status !== 'new') await env.DB.prepare(`UPDATE inquiries SET status = 'new' WHERE id = ?`).bind(m.inquiry_id).run()
  ctx.waitUntil(sendMail(env, env.ALERT_EMAIL, `Reply from the ${m.to_role}: ${label}`,
    `<p>The ${esc(m.to_role)} (${esc(m.to_email)}) replied about <b>${esc(label)}</b>:</p><p style="white-space:pre-wrap;background:#f6f7f9;padding:8px 10px">${esc(text)}</p><p><a href="${url.origin}/admin/#quotes">Open the quotes inbox</a></p>`, m.to_email))
  return page('Thanks, we got your reply', `<p>We'll get back to you soon.</p><p><a href="${esc(env.SITE_URL)}">Back to OPGrails</a></p>`)
}

async function servePhoto(key: string, env: Env, admin: boolean) {
  if (!/^[0-9a-f]{32}\.(webp|jpg|png)$/.test(key)) return new Response('Not found', { status: 404 })
  if (!admin) {
    const live = await env.DB.prepare(`SELECT 1 FROM listings WHERE photo_key = ? AND status = 'live'`).bind(key).first()
    if (!live) return new Response('Not found', { status: 404 })
  }
  const obj = await env.PHOTOS.get(key)
  if (!obj) return new Response('Not found', { status: 404 })
  return new Response(obj.body, { headers: { 'Content-Type': obj.httpMetadata?.contentType ?? 'image/webp', 'Cache-Control': admin ? 'private, no-store' : 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' } })
}

// ---------- admin API ----------

async function log(env: Env, admin: string, action: string, target: string, detail?: unknown) {
  await env.DB.prepare(`INSERT INTO admin_log (admin_email, action, target, detail, created_at) VALUES (?, ?, ?, ?, ?)`)
    .bind(admin, action, target, detail === undefined ? null : JSON.stringify(detail), now()).run()
}

async function adminApi(req: Request, env: Env, ctx: ExecutionContext, admin: string, path: string) {
  const url = new URL(req.url)
  if (req.method === 'GET' && path === 'listings') {
    const status = url.searchParams.get('status') ?? 'pending'
    const where = status === 'all' ? '' : 'WHERE l.status = ?'
    const stmt = env.DB.prepare(`SELECT l.*, (SELECT COUNT(*) FROM listings o WHERE o.seller_email = l.seller_email AND o.id != l.id) AS other_listings
      FROM listings l ${where} ORDER BY ${status === 'pending' ? 'l.confirmed_at ASC' : 'l.created_at DESC'} LIMIT 200`)
    const { results } = await (status === 'all' ? stmt : stmt.bind(status)).all()
    const counts = await env.DB.prepare(`SELECT status, COUNT(*) AS n FROM listings GROUP BY status`).all<{ status: string; n: number }>()
    return json({ listings: results, counts: Object.fromEntries(counts.results.map(r => [r.status, r.n])), admin })
  }
  if (req.method === 'GET' && path === 'inquiries') {
    const status = url.searchParams.get('status') ?? 'open'
    const where = status === 'all' ? '' : status === 'open' ? `WHERE i.status IN ('new', 'replied')` : 'WHERE i.status = ?'
    const stmt = env.DB.prepare(`SELECT i.*, l.card_id, l.photo_key, l.price_cents, l.currency, l.condition, l.grader, l.grade, l.status AS listing_status,
      l.seller_name, l.seller_email, l.seller_phone FROM inquiries i JOIN listings l ON l.id = i.listing_id ${where} ORDER BY i.created_at DESC LIMIT 200`)
    const { results } = await (status === 'all' || status === 'open' ? stmt : stmt.bind(status)).all()
    const ids = results.map(r => (r as { id: string }).id)
    const msgs = ids.length ? (await env.DB.prepare(`SELECT id, inquiry_id, to_role, to_email, subject, body, admin_email, ok, created_at, direction FROM messages WHERE inquiry_id IN (${ids.map(() => '?').join(',')}) ORDER BY created_at`).bind(...ids).all()).results : []
    for (const r of results as Record<string, unknown>[]) r.messages = msgs.filter(m => (m as { inquiry_id: string }).inquiry_id === r.id)
    const counts = await env.DB.prepare(`SELECT status, COUNT(*) AS n FROM inquiries GROUP BY status`).all<{ status: string; n: number }>()
    return json({ inquiries: results, counts: Object.fromEntries(counts.results.map(r => [r.status, r.n])) })
  }
  if (req.method === 'GET' && path === 'log') {
    const { results } = await env.DB.prepare(`SELECT * FROM admin_log ORDER BY id DESC LIMIT 200`).all()
    return json({ log: results })
  }
  if (req.method !== 'POST') return json({ error: 'Not found' }, 404)
  // Admin writes only from the control panel itself.
  if (req.headers.get('Origin') !== url.origin) return json({ error: 'Bad origin' }, 403)
  const body = await req.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))

  if (path === 'block') {
    const value = String(body.value ?? '').trim().toLowerCase()
    if (!value) return json({ error: 'Nothing to block' }, 400)
    await env.DB.prepare(`INSERT OR REPLACE INTO blocked (value, reason, created_at) VALUES (?, ?, ?)`).bind(value, String(body.reason ?? '').slice(0, 200), now()).run()
    await log(env, admin, 'block', value, { reason: body.reason })
    return json({ ok: true })
  }

  const e = path.match(/^inquiries\/([0-9a-f]{16})\/email$/)
  if (e) {
    const to = body.to === 'seller' ? 'seller' : 'buyer'
    const subject = String(body.subject ?? '').replace(/\s+/g, ' ').trim().slice(0, 200)
    const text = String(body.body ?? '').replace(/\r/g, '').trim().slice(0, 5000)
    if (!subject || text.length < 2) return json({ error: 'Please write a subject and a message' }, 400)
    const q = await env.DB.prepare(`SELECT i.*, l.seller_email, l.seller_name FROM inquiries i JOIN listings l ON l.id = i.listing_id WHERE i.id = ?`).bind(e[1])
      .first<{ status: string; buyer_email: string; seller_email: string }>()
    if (!q) return json({ error: 'Request not found' }, 404)
    const address = to === 'seller' ? q.seller_email : q.buyer_email
    if (!EMAIL_RE.test(address)) return json({ error: 'That email address was deleted' }, 400)
    const token = randomId(24)
    const link = `${url.origin}/reply?t=${token}`
    const html = `<div style="font:15px/1.5 system-ui,sans-serif"><div style="white-space:pre-wrap">${esc(text)}</div>
<p style="margin:24px 0"><a href="${link}" style="background:#1f7a4d;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:600">Reply here</a></p>
<p style="color:#5f6675;font-size:13px">This link is private to you. You can also just reply to this email.</p></div>`
    const ok = await sendMail(env, address, subject, html, env.ALERT_EMAIL)
    await env.DB.prepare(`INSERT INTO messages (inquiry_id, to_role, to_email, subject, body, admin_email, ok, created_at, direction, reply_token) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'out', ?)`)
      .bind(e[1], to, address, subject, text, admin, ok ? 1 : 0, now(), ok ? token : null).run()
    if (!ok) return json({ error: 'The mail service refused this email. Please try again in a minute.' }, 502)
    if (to === 'buyer' && q.status === 'new') await env.DB.prepare(`UPDATE inquiries SET status = 'replied' WHERE id = ?`).bind(e[1]).run()
    await log(env, admin, `email ${to}`, e[1], { subject })
    return json({ ok: true })
  }

  const q = path.match(/^inquiries\/([0-9a-f]{16})\/update$/)
  if (q) {
    const sets: string[] = [], vals: unknown[] = [], changed: Record<string, unknown> = {}
    if (typeof body.status === 'string') { if (!INQUIRY_STATUSES.includes(body.status)) return json({ error: 'Bad status' }, 400); sets.push('status = ?'); vals.push(body.status); changed.status = body.status }
    if (typeof body.admin_notes === 'string') { sets.push('admin_notes = ?'); vals.push(body.admin_notes.slice(0, 2000)); changed.admin_notes = body.admin_notes }
    if (!sets.length) return json({ error: 'Nothing to change' }, 400)
    const r = await env.DB.prepare(`UPDATE inquiries SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, q[1]).run()
    if (!r.meta.changes) return json({ error: 'Request not found' }, 404)
    await log(env, admin, 'quote', q[1], changed)
    return json({ ok: true })
  }

  const m = path.match(/^listings\/([0-9a-f]{16})\/(approve|reject|update)$/)
  if (!m) return json({ error: 'Not found' }, 404)
  const [, id, action] = m
  const row = await env.DB.prepare(`SELECT * FROM listings WHERE id = ?`).bind(id).first<ListingRow>()
  if (!row) return json({ error: 'Listing not found' }, 404)
  const card = (await cardList(env))?.get(row.card_id)
  const label = card?.label ?? row.card_id

  if (action === 'approve') {
    if (!['pending', 'rejected', 'removed', 'expired'].includes(row.status)) return json({ error: `Can't approve a listing that is ${row.status}` }, 400)
    const t = now()
    await env.DB.prepare(`UPDATE listings SET status = 'live', approved_at = ?, expires_at = ?, reject_reason = NULL WHERE id = ?`).bind(t, addDays(t, Number(env.LISTING_DAYS) || 60), id).run()
    await log(env, admin, 'approve', id)
    ctx.waitUntil(sendMail(env, row.seller_email, 'Your OPGrails listing is live',
      `<p>Hi ${esc(row.seller_name)},</p><p>Your listing for <b>${esc(label)}</b> is now live${card ? ` on <a href="${esc(card.url)}">its card page</a>` : ''}. When a buyer asks about it, we'll get in touch with you.</p><p>It stays up for ${Number(env.LISTING_DAYS) || 60} days. Reply to this email if it sells elsewhere or you want to change it.</p><p>OPGrails</p>`, env.ALERT_EMAIL))
    return json({ ok: true })
  }
  if (action === 'reject') {
    const reason = String(body.reason ?? '').trim().slice(0, 500)
    if (!reason) return json({ error: 'Please give a reason' }, 400)
    await env.DB.prepare(`UPDATE listings SET status = 'rejected', reject_reason = ? WHERE id = ?`).bind(reason, id).run()
    await log(env, admin, 'reject', id, { reason })
    if (body.notify !== false) ctx.waitUntil(sendMail(env, row.seller_email, 'About your OPGrails listing',
      `<p>Hi ${esc(row.seller_name)},</p><p>We couldn't publish your listing for <b>${esc(label)}</b>:</p><p>${esc(reason)}</p><p>You're welcome to list it again from the card's page. Reply to this email with any questions.</p><p>OPGrails</p>`, env.ALERT_EMAIL))
    return json({ ok: true })
  }
  // update: edit public text, price, notes, or move between live / sold / removed / expired.
  const sets: string[] = [], vals: unknown[] = [], changed: Record<string, unknown> = {}
  const put = (col: string, v: unknown) => { sets.push(`${col} = ?`); vals.push(v); changed[col] = v }
  if (typeof body.description === 'string') put('description', body.description.trim().slice(0, 280))
  if (typeof body.seller_name === 'string') put('seller_name', body.seller_name.trim().slice(0, 40))
  if (typeof body.admin_notes === 'string') put('admin_notes', body.admin_notes.slice(0, 2000))
  if (body.price !== undefined) {
    const p = body.price === null || body.price === '' ? null : Number(body.price)
    if (p !== null && (!Number.isFinite(p) || p <= 0)) return json({ error: 'Bad price' }, 400)
    put('price_cents', p === null ? null : Math.round(p * 100))
  }
  if (typeof body.currency === 'string') { if (!CURRENCIES.includes(body.currency)) return json({ error: 'Bad currency' }, 400); put('currency', body.currency) }
  if (typeof body.status === 'string') {
    if (!['live', 'sold', 'removed', 'expired', 'pending'].includes(body.status)) return json({ error: 'Bad status' }, 400)
    put('status', body.status)
  }
  if (typeof body.extend_days === 'number' && body.extend_days > 0 && body.extend_days <= 365) put('expires_at', addDays(row.expires_at && row.expires_at > now() ? row.expires_at : now(), body.extend_days))
  if (!sets.length) return json({ error: 'Nothing to change' }, 400)
  await env.DB.prepare(`UPDATE listings SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, id).run()
  await log(env, admin, 'update', id, changed)
  return json({ ok: true })
}

// ---------- daily clean-up ----------

async function cleanUp(env: Env) {
  const t = now()
  await env.DB.prepare(`UPDATE listings SET status = 'expired' WHERE status = 'live' AND expires_at < ?`).bind(t).run()
  // Never confirmed after 2 days: delete with the photo.
  const { results: stale } = await env.DB.prepare(`SELECT id, photo_key FROM listings WHERE status = 'unverified' AND created_at < ?`).bind(addDays(t, -2)).all<{ id: string; photo_key: string }>()
  for (const r of stale) { await env.PHOTOS.delete(r.photo_key); await env.DB.prepare(`DELETE FROM listings WHERE id = ?`).bind(r.id).run() }
  // Closed for about 6 months: wipe contact details and private notes, keep the bare record.
  await env.DB.prepare(`UPDATE listings SET seller_email = 'deleted', seller_phone = NULL, private_comments = NULL, ip_hash = NULL, confirm_token = NULL
    WHERE status IN ('sold', 'expired', 'rejected', 'removed') AND seller_email != 'deleted' AND COALESCE(expires_at, created_at) < ?`).bind(addDays(t, -KEEP_DAYS)).run()
  await env.DB.prepare(`UPDATE inquiries SET buyer_email = 'deleted', buyer_phone = NULL, ip_hash = NULL
    WHERE buyer_email != 'deleted' AND created_at < ?`).bind(addDays(t, -KEEP_DAYS)).run()
  await env.DB.prepare(`UPDATE messages SET to_email = 'deleted' WHERE to_email != 'deleted' AND created_at < ?`).bind(addDays(t, -KEEP_DAYS)).run()
}

// ---------- router ----------

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url)
    const path = url.pathname
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors(req, env), 'Access-Control-Max-Age': '86400' } })
    try {
      if (path === '/api/listings' && req.method === 'GET') return await listForCard(req, env)
      if (path === '/api/listings' && req.method === 'POST') return await submitListing(req, env, ctx)
      if (path === '/api/inquiries' && req.method === 'POST') return await submitInquiry(req, env, ctx)
      if (path === '/reply' && (req.method === 'GET' || req.method === 'POST')) return await replyPage(req, env, ctx)
      if (path === '/api/confirm' && req.method === 'GET') return await confirmListing(req, env, ctx)
      if (path.startsWith('/photos/') && req.method === 'GET') return await servePhoto(path.slice(8), env, false)
      if (path === '/admin' || path.startsWith('/admin/')) {
        const admin = await adminEmail(req, env)
        if (!admin) return page('Not allowed', '<p>Sign in with an OPGrails admin email to open the control panel.</p>', 403)
        if (path === '/admin' || path === '/admin/') return new Response(ADMIN_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'Content-Security-Policy': "default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self' https://opgrails.com" } })
        if (path.startsWith('/admin/photos/')) return await servePhoto(path.slice(14), env, true)
        if (path.startsWith('/admin/api/')) return await adminApi(req, env, ctx, admin, path.slice(11))
      }
      if (path === '/') return Response.redirect(env.SITE_URL, 302)
      return json({ error: 'Not found' }, 404)
    } catch (e) {
      console.error(e)
      return json({ error: 'Something went wrong. Please try again.' }, 500, cors(req, env))
    }
  },
  async scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(cleanUp(env))
  },
} satisfies ExportedHandler<Env>
