// OPGrails marketplace API (Cloudflare Worker).
//
// Public:  GET  /api/listings?card=<id>   live listings for one card (public fields only)
//          POST /api/listings             a seller submits a listing (multipart form, Turnstile checked)
//          GET  /api/confirm?token=...    the link in the seller's email; moves the listing to review
//          GET  /photos/<key>             photo of a live listing
//          POST /api/inquiries            a buyer asks for a quote on a live listing (Turnstile checked)
//          POST /api/wanted               a buyer asks for a card ("wanted" request; email confirm + review, like listings)
//          POST /api/offers               a seller answers a live wanted request ("I have one")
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
const OPEN_WANTED_PER_EMAIL = 3
const WANTED_STATUSES = ['unverified', 'pending', 'live', 'found', 'expired', 'rejected', 'removed']
const INQUIRY_STATUSES = ['new', 'replied', 'closed', 'spam']
/** Contact details are wiped this many days after a listing closes. */
const KEEP_DAYS = 183
/** A "Reply here" link works this long, for this many replies. */
const REPLY_DAYS = 90
const REPLIES_PER_LINK = 10
/** Buyer–seller chat: longest message, messages a chat can take per day, and minutes between email alerts to one side. */
const CHAT_MSG_MAX = 2000
const CHAT_PER_DAY = 200
const CHAT_ALERT_MINUTES = 30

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
interface WantedRow {
  id: string; card_id: string; condition: 'any' | 'raw' | 'graded'; grader: string | null; min_grade: string | null; max_price_cents: number | null; currency: string
  note: string | null; buyer_name: string; buyer_email: string; buyer_phone: string | null; private_comments: string | null; admin_notes: string | null
  status: string; reject_reason: string | null; confirm_token: string | null; ip_hash: string | null; created_at: string; confirmed_at: string | null; approved_at: string | null; expires_at: string | null
}
const publicWanted = (r: WantedRow) => ({
  id: r.id, cardId: r.card_id, condition: r.condition, grader: r.grader, minGrade: r.min_grade, maxPrice: r.max_price_cents === null ? null : r.max_price_cents / 100,
  currency: r.currency, note: r.note, buyer: r.buyer_name, postedAt: r.approved_at, verified: !!(r as { verified?: number }).verified,
})
/** "PSA 9 or better", "Raw", "Any condition". */
const wantedCondition = (r: Pick<WantedRow, 'condition' | 'grader' | 'min_grade'>) =>
  r.condition === 'raw' ? 'Raw' : r.condition === 'graded' ? `${r.grader ?? 'Graded'}${r.min_grade ? ` ${r.min_grade} or better` : ''}` : 'Any condition'
const centsText = (c: number | null, cur: string, none = 'Make an offer') => c === null ? none : `${(c / 100).toLocaleString('en-GB', { maximumFractionDigits: 2 })} ${cur}`

const publicListing = (r: ListingRow, base: string) => ({
  id: r.id, cardId: r.card_id, photo: `${base}/photos/${r.photo_key}`, description: r.description, condition: r.condition,
  grader: r.grader, grade: r.grade, price: r.price_cents === null ? null : r.price_cents / 100, currency: r.currency,
  seller: r.seller_name, listedAt: r.approved_at, verified: !!(r as { verified?: number }).verified,
})

// ---------- verified users (by email) ----------

/** SQL for "is this email verified", as a column named verified. */
const VERIFIED = (col: string) => `(SELECT COUNT(*) FROM verified_users v WHERE v.email = ${col}) AS verified`
async function isVerified(env: Env, email: string) {
  return !!(await env.DB.prepare(`SELECT 1 FROM verified_users WHERE email = ?`).bind(email).first())
}
async function setVerified(env: Env, admin: string, email: string, on: boolean, note?: string) {
  email = email.trim().toLowerCase()
  if (!EMAIL_RE.test(email)) return false
  if (on) await env.DB.prepare(`INSERT INTO verified_users (email, verified_by, verified_at, note) VALUES (?, ?, ?, ?) ON CONFLICT (email) DO UPDATE SET note = COALESCE(excluded.note, verified_users.note)`)
    .bind(email, admin, now(), note || null).run()
  else await env.DB.prepare(`DELETE FROM verified_users WHERE email = ?`).bind(email).run()
  await log(env, admin, on ? 'user verified' : 'user unverified', email, note ? { note } : undefined)
  return true
}

async function listForCard(req: Request, env: Env) {
  const url = new URL(req.url)
  const card = url.searchParams.get('card') ?? ''
  if (!/^[\w.-]{1,80}$/.test(card)) return json({ error: 'Unknown card' }, 400, cors(req, env))
  const { results } = await env.DB.prepare(`SELECT *, ${VERIFIED('seller_email')} FROM listings WHERE card_id = ? AND status = 'live' ORDER BY approved_at DESC LIMIT 50`).bind(card).all<ListingRow>()
  const { results: wanted } = await env.DB.prepare(`SELECT *, ${VERIFIED('buyer_email')} FROM wanted WHERE card_id = ? AND status = 'live' ORDER BY approved_at DESC LIMIT 50`).bind(card).all<WantedRow>()
  return json({ listings: results.map(r => publicListing(r, url.origin)), wanted: wanted.map(publicWanted) }, 200, { ...cors(req, env), 'Cache-Control': 'public, max-age=60' })
}

/** Everything live, for the site-wide "For sale" and "Wanted" pages. */
async function listAll(req: Request, env: Env) {
  const base = new URL(req.url).origin
  const { results } = await env.DB.prepare(`SELECT *, ${VERIFIED('seller_email')} FROM listings WHERE status = 'live' ORDER BY approved_at DESC LIMIT 500`).all<ListingRow>()
  const { results: wanted } = await env.DB.prepare(`SELECT *, ${VERIFIED('buyer_email')} FROM wanted WHERE status = 'live' ORDER BY approved_at DESC LIMIT 500`).all<WantedRow>()
  return json({ listings: results.map(r => publicListing(r, base)), wanted: wanted.map(publicWanted) }, 200, { ...cors(req, env), 'Cache-Control': 'public, max-age=60' })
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
  const origin = new URL(req.url).origin
  if (await isVerified(env, email)) {
    // Verified seller: no confirmation email, straight to review.
    const row = await env.DB.prepare(`SELECT * FROM listings WHERE id = ?`).bind(id).first<ListingRow>()
    if (row) await listingConfirmed(env, ctx, origin, row, true)
    ctx.waitUntil(sendMail(env, email, 'We got your OPGrails listing',
      `<p>Hi ${esc(sellerName)},</p><p>Thanks for listing <b>${esc(card?.label ?? cardId)}</b>. As a verified seller you don't need to confirm your email: we'll review it shortly and email you when it goes live.</p><p>OPGrails</p>`))
    return json({ ok: true, verified: true }, 200, h)
  }
  const link = `${origin}/api/confirm?token=${token}`
  ctx.waitUntil(sendMail(env, email, 'Confirm your OPGrails listing',
    `<p>Hi ${esc(sellerName)},</p><p>Thanks for listing <b>${esc(card?.label ?? cardId)}</b> on OPGrails. Please confirm your email so we can review it:</p><p><a href="${link}">Confirm my listing</a></p><p>We check every listing by hand and email you when it goes live. If you didn't do this, ignore this email and the listing is deleted in 2 days.</p><p>OPGrails</p>`))
  return json({ ok: true }, 200, h)
}

/** Email confirmed (or skipped for a verified email): the listing waits for review, and OPGrails gets an alert. */
async function listingConfirmed(env: Env, ctx: ExecutionContext, origin: string, row: ListingRow, verified = false) {
  await env.DB.prepare(`UPDATE listings SET status = 'pending', confirmed_at = ? WHERE id = ?`).bind(now(), row.id).run()
  const card = (await cardList(env))?.get(row.card_id)
  const price = row.price_cents === null ? 'Price on request' : `${(row.price_cents / 100).toLocaleString('en-GB')} ${row.currency}`
  ctx.waitUntil(sendMail(env, env.ALERT_EMAIL, `New listing to review: ${card?.label ?? row.card_id}${verified ? ' (verified seller)' : ''}`,
    `<p><b>${esc(card?.label ?? row.card_id)}</b>, ${esc(price)}, from ${esc(row.seller_name)} (${esc(row.seller_email)})${verified ? ', a verified seller' : ''}.</p><p>${esc(row.description)}</p><p><a href="${origin}/admin/">Open the review queue</a></p>`))
}
async function wantedConfirmed(env: Env, ctx: ExecutionContext, origin: string, w: WantedRow, verified = false) {
  await env.DB.prepare(`UPDATE wanted SET status = 'pending', confirmed_at = ? WHERE id = ?`).bind(now(), w.id).run()
  const label = (await cardList(env))?.get(w.card_id)?.label ?? w.card_id
  ctx.waitUntil(sendMail(env, env.ALERT_EMAIL, `New card request to review: ${label}${verified ? ' (verified buyer)' : ''}`,
    `<p><b>${esc(w.buyer_name)}</b> (${esc(w.buyer_email)})${verified ? ', a verified buyer,' : ''} wants <b>${esc(label)}</b>: ${esc(wantedCondition(w))}, ${esc(centsText(w.max_price_cents, w.currency, 'no price given'))}.</p>${w.note ? `<p>${esc(w.note)}</p>` : ''}<p><a href="${origin}/admin/#wanted">Open the wanted requests</a></p>`))
}

async function confirmListing(req: Request, env: Env, ctx: ExecutionContext) {
  const token = new URL(req.url).searchParams.get('token') ?? ''
  if (!/^[0-9a-f]{48}$/.test(token)) return page('Link not valid', '<p>This confirmation link is not valid.</p>', 400)
  const row = await env.DB.prepare(`SELECT * FROM listings WHERE confirm_token = ?`).bind(token).first<ListingRow>()
  if (!row) {
    const w = await env.DB.prepare(`SELECT * FROM wanted WHERE confirm_token = ?`).bind(token).first<WantedRow>()
    if (w) {
      if (w.status === 'unverified') await wantedConfirmed(env, ctx, new URL(req.url).origin, w)
      return page('Thanks, your request is waiting for review', `<p>We check every request by hand, usually within a day, and email you when it's live. When a seller has one, we'll get in touch.</p><p><a href="${esc(env.SITE_URL)}">Back to OPGrails</a></p>`)
    }
  }
  if (!row) return page('Link not valid', '<p>This link has expired or was already used. You can list your card again from its page on OPGrails.</p>', 404)
  if (row.status === 'unverified') await listingConfirmed(env, ctx, new URL(req.url).origin, row)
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
  await env.DB.prepare(`INSERT INTO inquiries (id, kind, listing_id, buyer_name, buyer_email, buyer_phone, message, offer_cents, currency, status, ip_hash, created_at) VALUES (?, 'quote', ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`)
    .bind(id, listingId, name, email, phone || null, message, offer === null ? null : Math.round(offer * 100), row.currency, ip, now()).run()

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

/** Shared checks for the public forms: origin, Turnstile, block list. Returns the parsed form or an error response. */
async function publicForm(req: Request, env: Env): Promise<{ form: FormData; ip: string; h: Record<string, string> } | Response> {
  const h = cors(req, env)
  if (!h['Access-Control-Allow-Origin']) return json({ error: 'Not allowed from this site' }, 403, h)
  let form: FormData
  try { form = await req.formData() } catch { return json({ error: 'Could not read the form' }, 400, h) }
  if (!(await turnstileOk(clean(form.get('cf-turnstile-response'), 2048), req, env))) return json({ error: 'The spam check failed. Please try again.' }, 400, h)
  return { form, ip: await ipHash(req, env), h }
}

async function submitWanted(req: Request, env: Env, ctx: ExecutionContext) {
  const pf = await publicForm(req, env)
  if (pf instanceof Response) return pf
  const { form, ip, h } = pf
  const bad = (error: string, status = 400) => json({ error }, status, h)
  const cardId = clean(form.get('cardId'), 80)
  const condition = (['any', 'raw', 'graded'] as const).find(c => c === clean(form.get('condition'), 10)) ?? 'any'
  const graderRaw = condition === 'graded' ? clean(form.get('grader'), 20) : ''
  const grader = graderRaw && graderRaw !== 'Any' ? graderRaw : ''
  const minGrade = condition === 'graded' ? clean(form.get('minGrade'), 10) : ''
  const priceRaw = clean(form.get('maxPrice'), 12).replace(',', '.')
  const currency = clean(form.get('currency'), 3).toUpperCase() || 'EUR'
  const note = cleanText(form.get('note'), 200)
  const name = clean(form.get('name'), 40)
  const email = clean(form.get('email'), 120).toLowerCase()
  const phone = clean(form.get('phone'), 30)
  const comments = cleanText(form.get('comments'), 1000)

  if (!/^[\w.-]{1,80}$/.test(cardId)) return bad('Unknown card')
  const cards = await cardList(env)
  if (cards && !cards.has(cardId)) return bad('Unknown card')
  if (grader && !GRADERS.includes(grader)) return bad('Please pick the grading company.')
  if (minGrade && !/^[\w. +-]{1,10}$/.test(minGrade)) return bad('Please enter a grade like 9 or 10.')
  const price = priceRaw ? Number(priceRaw) : null
  if (price !== null && (!Number.isFinite(price) || price <= 0 || price > 10_000_000)) return bad('Please enter your budget as a number, or leave it empty.')
  if (!CURRENCIES.includes(currency)) return bad('Unknown currency')
  if (hasContact(note) || hasContact(name)) return bad('Please leave links, emails and phone numbers out of the public text. Put them in the private fields instead.')
  if (name.length < 2) return bad('Please enter a name or nickname to show on the request.')
  if (!EMAIL_RE.test(email)) return bad('Please enter a valid email address.')
  if (phone && !/^[+\d][\d\s().-]{5,28}$/.test(phone)) return bad('Please enter a valid phone number, or leave it empty.')
  if (form.get('consent') !== 'yes') return bad('Please accept the terms to post your request.')

  const blocked = await env.DB.prepare(`SELECT 1 FROM blocked WHERE value IN (?, ?)`).bind(email, ip).first()
  if (blocked) return bad('We can’t take requests from this address. Contact info@opgrails.com if you think this is a mistake.', 403)
  const hourAgo = new Date(Date.now() - 3600e3).toISOString()
  const recent = await env.DB.prepare(`SELECT COUNT(*) AS n FROM wanted WHERE ip_hash = ? AND created_at > ?`).bind(ip, hourAgo).first<{ n: number }>()
  if ((recent?.n ?? 0) >= SUBMITS_PER_HOUR) return bad('Too many requests in a short time. Please try again in an hour.', 429)
  const open = await env.DB.prepare(`SELECT COUNT(*) AS n FROM wanted WHERE buyer_email = ? AND status IN ('unverified', 'pending', 'live')`).bind(email).first<{ n: number }>()
  if ((open?.n ?? 0) >= OPEN_WANTED_PER_EMAIL) return bad(`You already have ${OPEN_WANTED_PER_EMAIL} open requests. Wait until one is found or ends, or contact info@opgrails.com.`, 429)

  const id = randomId(8)
  const token = randomId(24)
  await env.DB.prepare(`INSERT INTO wanted (id, card_id, condition, grader, min_grade, max_price_cents, currency, note, buyer_name, buyer_email, buyer_phone, private_comments, status, confirm_token, ip_hash, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unverified', ?, ?, ?)`)
    .bind(id, cardId, condition, grader || null, minGrade || null, price === null ? null : Math.round(price * 100), currency, note || null, name, email, phone || null, comments || null, token, ip, now()).run()
  const label = cards?.get(cardId)?.label ?? cardId
  const origin = new URL(req.url).origin
  if (await isVerified(env, email)) {
    const row = await env.DB.prepare(`SELECT * FROM wanted WHERE id = ?`).bind(id).first<WantedRow>()
    if (row) await wantedConfirmed(env, ctx, origin, row, true)
    ctx.waitUntil(sendMail(env, email, 'We got your OPGrails card request',
      `<p>Hi ${esc(name)},</p><p>Thanks for asking for <b>${esc(label)}</b>. As a verified member you don't need to confirm your email: we'll review your request shortly and email you when it's live.</p><p>OPGrails</p>`))
    return json({ ok: true, verified: true }, 200, h)
  }
  const link = `${origin}/api/confirm?token=${token}`
  ctx.waitUntil(sendMail(env, email, 'Confirm your OPGrails card request',
    `<p>Hi ${esc(name)},</p><p>Thanks for asking for <b>${esc(label)}</b> on OPGrails. Please confirm your email so we can review your request:</p><p><a href="${link}">Confirm my request</a></p><p>We check every request by hand and email you when it's live. If you didn't do this, ignore this email and the request is deleted in 2 days.</p><p>OPGrails</p>`))
  return json({ ok: true }, 200, h)
}

async function submitOffer(req: Request, env: Env, ctx: ExecutionContext) {
  const pf = await publicForm(req, env)
  if (pf instanceof Response) return pf
  const { form, ip, h } = pf
  const bad = (error: string, status = 400) => json({ error }, status, h)
  const wantedId = clean(form.get('wantedId'), 16)
  const name = clean(form.get('name'), 60)
  const email = clean(form.get('email'), 120).toLowerCase()
  const phone = clean(form.get('phone'), 30)
  const message = cleanText(form.get('message'), 1500)
  const priceRaw = clean(form.get('price'), 12).replace(',', '.')

  if (!/^[0-9a-f]{16}$/.test(wantedId)) return bad('Unknown request')
  const w = await env.DB.prepare(`SELECT * FROM wanted WHERE id = ?`).bind(wantedId).first<WantedRow>()
  if (!w || w.status !== 'live') return bad('This request is no longer open.', 404)
  if (name.length < 2) return bad('Please enter your name.')
  if (!EMAIL_RE.test(email)) return bad('Please enter a valid email address.')
  if (phone && !/^[+\d][\d\s().-]{5,28}$/.test(phone)) return bad('Please enter a valid phone number, or leave it empty.')
  if (message.length < 5) return bad('Please describe your copy in a few words.')
  const price = priceRaw ? Number(priceRaw) : null
  if (price !== null && (!Number.isFinite(price) || price <= 0 || price > 10_000_000)) return bad('Please enter your price as a number, or leave it empty.')

  const blocked = await env.DB.prepare(`SELECT 1 FROM blocked WHERE value IN (?, ?)`).bind(email, ip).first()
  if (blocked) return bad('We can’t take messages from this address. Contact info@opgrails.com if you think this is a mistake.', 403)
  const hourAgo = new Date(Date.now() - 3600e3).toISOString()
  const recent = await env.DB.prepare(`SELECT COUNT(*) AS n FROM inquiries WHERE ip_hash = ? AND created_at > ?`).bind(ip, hourAgo).first<{ n: number }>()
  if ((recent?.n ?? 0) >= QUOTES_PER_HOUR) return bad('Too many messages in a short time. Please try again in an hour.', 429)

  const id = randomId(8)
  await env.DB.prepare(`INSERT INTO inquiries (id, kind, wanted_id, buyer_name, buyer_email, buyer_phone, message, offer_cents, currency, status, ip_hash, created_at) VALUES (?, 'offer', ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`)
    .bind(id, wantedId, name, email, phone || null, message, price === null ? null : Math.round(price * 100), w.currency, ip, now()).run()
  const card = (await cardList(env))?.get(w.card_id)
  const label = card?.label ?? w.card_id
  const origin = new URL(req.url).origin
  ctx.waitUntil(sendMail(env, env.ALERT_EMAIL, `A seller has one: ${label}`,
    `<p><b>${esc(name)}</b> (${esc(email)}${phone ? `, ${esc(phone)}` : ''}) has <b>${esc(label)}</b> for the request from ${esc(w.buyer_name)} (${esc(wantedCondition(w))}, ${esc(centsText(w.max_price_cents, w.currency, 'no budget given'))}).</p>
<p>Their price: ${esc(centsText(price === null ? null : Math.round(price * 100), w.currency, '—'))}</p><p style="white-space:pre-wrap;background:#f6f7f9;padding:8px 10px">${esc(message)}</p>
<p>Buyer: ${esc(w.buyer_name)} (${esc(w.buyer_email)}${w.buyer_phone ? `, ${esc(w.buyer_phone)}` : ''})</p>
<p>Reply to this email to answer the seller. <a href="${origin}/admin/#quotes">Open the inbox</a></p>`, email))
  ctx.waitUntil(sendMail(env, email, `We got your message about ${label}`,
    `<p>Hi ${esc(name)},</p><p>Thanks for answering the request for <b>${esc(label)}</b>${card ? ` (<a href="${esc(card.url)}">see the card</a>)` : ''}. We'll pass it on to the buyer and get back to you, usually within a day or two.</p><p>Your message:</p><p style="white-space:pre-wrap">${esc(message)}</p><p>OPGrails</p>`, env.ALERT_EMAIL))
  return json({ ok: true }, 200, h)
}

/**
 * One inquiry with both sides resolved. For a quote the sender is the buyer and the seller comes from the listing;
 * for an offer the sender is the seller and the buyer comes from the wanted request.
 */
const INQ_SELECT = `SELECT i.*, l.card_id AS l_card, l.photo_key, l.price_cents AS l_price, l.status AS listing_status, l.seller_name AS l_name, l.seller_email AS l_email, l.seller_phone AS l_phone,
  l.condition AS l_condition, l.grader AS l_grader, l.grade AS l_grade, l.description AS l_desc,
  w.card_id AS w_card, w.status AS wanted_status, w.max_price_cents AS w_price, w.condition AS w_condition, w.grader AS w_grader, w.min_grade AS w_min_grade, w.note AS w_note,
  w.buyer_name AS w_name, w.buyer_email AS w_email, w.buyer_phone AS w_phone
  FROM inquiries i LEFT JOIN listings l ON l.id = i.listing_id LEFT JOIN wanted w ON w.id = i.wanted_id`
type Party = { name: string; email: string; phone: string | null }
function sides(r: Record<string, unknown>) {
  const sender: Party = { name: r.buyer_name as string, email: r.buyer_email as string, phone: r.buyer_phone as string | null }
  const offer = r.kind === 'offer'
  const other: Party = offer ? { name: r.w_name as string, email: r.w_email as string, phone: r.w_phone as string | null } : { name: r.l_name as string, email: r.l_email as string, phone: r.l_phone as string | null }
  const buyer = offer ? other : sender, seller = offer ? sender : other
  return {
    id: r.id as string, kind: (offer ? 'offer' : 'quote') as 'offer' | 'quote', status: r.status as string, card_id: (offer ? r.w_card : r.l_card) as string,
    message: r.message as string, offer_cents: r.offer_cents as number | null, currency: (r.currency as string | null) ?? 'EUR', admin_notes: r.admin_notes as string | null, created_at: r.created_at as string,
    listing_id: r.listing_id as string | null, photo_key: r.photo_key as string | null, listing_status: r.listing_status as string | null,
    wanted_id: r.wanted_id as string | null, wanted_status: r.wanted_status as string | null,
    wanted_text: offer ? `${wantedCondition({ condition: r.w_condition as WantedRow['condition'], grader: r.w_grader as string | null, min_grade: r.w_min_grade as string | null })}, ${centsText(r.w_price as number | null, (r.currency as string) ?? 'EUR', 'no budget given')}` : null,
    price_cents: (offer ? r.w_price : r.l_price) as number | null,
    listing_text: offer ? null : `${r.l_condition === 'graded' ? `${r.l_grader} ${r.l_grade}` : 'Raw'}`, listing_desc: (offer ? null : r.l_desc) as string | null,
    buyer_name: buyer.name, buyer_email: buyer.email, buyer_phone: buyer.phone, seller_name: seller.name, seller_email: seller.email, seller_phone: seller.phone,
  }
}
type Sides = ReturnType<typeof sides>
async function inquiry(env: Env, id: string): Promise<Sides | null> {
  const r = await env.DB.prepare(`${INQ_SELECT} WHERE i.id = ?`).bind(id).first<Record<string, unknown>>()
  return r ? sides(r) : null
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
  const inq = await inquiry(env, m.inquiry_id)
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

// ---------- buyer–seller chat ----------

type ChatSide = 'buyer' | 'seller'
interface ChatRow {
  id: string; inquiry_id: string; buyer_token: string; seller_token: string; status: 'open' | 'closed'; verified_by: string; created_at: string
  closed_at: string | null; last_message_at: string | null; buyer_notified_at: string | null; seller_notified_at: string | null; admin_notified_at: string | null
  buyer_seen_at: string | null; seller_seen_at: string | null
}
interface ChatMessage { id: number; chat_id: string; author: ChatSide | 'opgrails'; body: string; created_at: string }
const chatLink = (origin: string, token: string) => `${origin}/chat?t=${token}`
const otherSide = (s: ChatSide): ChatSide => s === 'buyer' ? 'seller' : 'buyer'

/** "Mark as valid seller": opens the chat for a quote request or offer and emails each side its own link. */
async function openChat(env: Env, origin: string, admin: string, q: Sides, note: string): Promise<ChatRow> {
  const existing = await env.DB.prepare(`SELECT * FROM chats WHERE inquiry_id = ?`).bind(q.id).first<ChatRow>()
  if (existing) return existing
  const t = now()
  const chat: ChatRow = {
    id: randomId(8), inquiry_id: q.id, buyer_token: randomId(24), seller_token: randomId(24), status: 'open', verified_by: admin, created_at: t,
    closed_at: null, last_message_at: t, buyer_notified_at: null, seller_notified_at: null, admin_notified_at: null, buyer_seen_at: null, seller_seen_at: null,
  }
  await env.DB.prepare(`INSERT INTO chats (id, inquiry_id, buyer_token, seller_token, status, verified_by, created_at, last_message_at) VALUES (?, ?, ?, ?, 'open', ?, ?, ?)`)
    .bind(chat.id, q.id, chat.buyer_token, chat.seller_token, admin, t, t).run()
  const welcome = note || 'OPGrails has checked this seller. You can now talk directly here: agree on the price, payment and how to hand over the card. Tip: meeting at a big event is the safest way.'
  await env.DB.prepare(`INSERT INTO chat_messages (chat_id, author, body, created_at) VALUES (?, 'opgrails', ?, ?)`).bind(chat.id, welcome, t).run()
  if (q.status === 'new') await env.DB.prepare(`UPDATE inquiries SET status = 'replied' WHERE id = ?`).bind(q.id).run()
  const label = (await cardList(env))?.get(q.card_id)?.label ?? q.card_id
  const mail = (side: ChatSide) => {
    const name = side === 'buyer' ? q.buyer_name : q.seller_name
    const other = side === 'buyer' ? `the seller, ${q.seller_name}` : `the buyer, ${q.buyer_name}`
    return sendMail(env, side === 'buyer' ? q.buyer_email : q.seller_email, `Your chat about ${label} is open`,
      `<p>Hi ${esc(name)},</p><p>OPGrails has checked the ${side === 'buyer' ? 'seller' : 'request'} for <b>${esc(label)}</b>, and you can now talk with ${esc(other)} directly in a private chat.</p>
<p><a href="${chatLink(origin, side === 'buyer' ? chat.buyer_token : chat.seller_token)}" style="display:inline-block;background:#1f7a4d;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:600">Open the chat</a></p>
<p>This link is only for you: anyone with it can read and write in the chat, so please don't share it. We'll email you when there's a new message.</p>
<p style="color:#5f6675;font-size:13px">OPGrails only puts buyers and sellers in touch and takes no fee or responsibility for the deal. Meeting in person at a big event is the safest way to buy or sell.</p><p>OPGrails</p>`)
  }
  const [b, se] = await Promise.all([mail('buyer'), mail('seller')])
  await log(env, admin, 'valid seller, chat opened', q.id, { chat: chat.id, emailed: { buyer: b, seller: se } })
  if (!(await isVerified(env, q.seller_email))) await setVerified(env, admin, q.seller_email, true, `Valid seller for ${label}`)
  return chat
}

/** Emails whoever should hear about a new chat message: the other side(s) and OPGrails, each at most every 30 minutes. */
async function chatAlerts(env: Env, origin: string, chat: ChatRow, q: Sides, author: ChatSide | 'opgrails', body: string) {
  const t = now(), quiet = addDays(t, -CHAT_ALERT_MINUTES / 1440)
  const label = (await cardList(env))?.get(q.card_id)?.label ?? q.card_id
  const who = author === 'opgrails' ? 'OPGrails' : author === 'buyer' ? `the buyer (${q.buyer_name})` : `the seller (${q.seller_name})`
  const snippet = `<p style="white-space:pre-wrap;background:#f6f7f9;padding:8px 10px;border-radius:6px">${esc(body.slice(0, 600))}${body.length > 600 ? '…' : ''}</p>`
  const jobs: Promise<unknown>[] = []
  for (const side of ['buyer', 'seller'] as const) {
    if (side === author) continue
    const email = side === 'buyer' ? q.buyer_email : q.seller_email
    const last = chat[`${side}_notified_at`]
    if (email === 'deleted' || (last && last > quiet)) continue
    await env.DB.prepare(`UPDATE chats SET ${side}_notified_at = ? WHERE id = ?`).bind(t, chat.id).run()
    jobs.push(sendMail(env, email, `New message about ${label}`, `<p>New message from ${esc(who)} about <b>${esc(label)}</b>:</p>${snippet}
<p><a href="${chatLink(origin, side === 'buyer' ? chat.buyer_token : chat.seller_token)}">Open the chat to reply</a></p><p style="color:#5f6675;font-size:13px">We send at most one email every ${CHAT_ALERT_MINUTES} minutes per chat.</p>`))
  }
  if (author !== 'opgrails' && !(chat.admin_notified_at && chat.admin_notified_at > quiet)) {
    await env.DB.prepare(`UPDATE chats SET admin_notified_at = ? WHERE id = ?`).bind(t, chat.id).run()
    jobs.push(sendMail(env, env.ALERT_EMAIL, `Chat message from the ${author}: ${label}`, `<p>New chat message from ${esc(who)} about <b>${esc(label)}</b>:</p>${snippet}<p><a href="${origin}/admin/#quotes">Open the control panel</a></p>`))
  }
  await Promise.all(jobs)
}

/** Stores one chat message; returns an error message or null. */
async function addChatMessage(env: Env, ctx: ExecutionContext, origin: string, chat: ChatRow, author: ChatSide | 'opgrails', raw: unknown): Promise<string | null> {
  if (chat.status !== 'open') return 'This chat is closed.'
  const body = String(raw ?? '').replace(/\r/g, '').replace(/\n{4,}/g, '\n\n\n').trim().slice(0, CHAT_MSG_MAX)
  if (!body) return 'Please write a message.'
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM chat_messages WHERE chat_id = ? AND created_at > ?`).bind(chat.id, addDays(now(), -1)).first<{ n: number }>()
  if ((n?.n ?? 0) >= CHAT_PER_DAY) return 'This chat has had a lot of messages today. Please try again tomorrow.'
  const t = now()
  await env.DB.prepare(`INSERT INTO chat_messages (chat_id, author, body, created_at) VALUES (?, ?, ?, ?)`).bind(chat.id, author, body, t).run()
  await env.DB.prepare(`UPDATE chats SET last_message_at = ? WHERE id = ?`).bind(t, chat.id).run()
  const q = await inquiry(env, chat.inquiry_id)
  if (q) ctx.waitUntil(chatAlerts(env, origin, chat, q, author, body))
  return null
}

async function chatByToken(env: Env, token: string): Promise<{ chat: ChatRow; side: ChatSide } | null> {
  if (!/^[0-9a-f]{48}$/.test(token)) return null
  const chat = await env.DB.prepare(`SELECT * FROM chats WHERE buyer_token = ? OR seller_token = ?`).bind(token, token).first<ChatRow>()
  return chat ? { chat, side: chat.buyer_token === token ? 'buyer' : 'seller' } : null
}
const chatHeaders = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex', 'X-Frame-Options': 'DENY' }
const publicMessages = (rows: ChatMessage[]) => rows.map(m => ({ id: m.id, author: m.author, body: m.body, at: m.created_at }))

/** The chat page (/chat?t=...), its messages as JSON (/chat/api), and the listing photo (/chat/photo). */
async function chatRoute(req: Request, env: Env, ctx: ExecutionContext, path: string) {
  const url = new URL(req.url)
  const form = req.method === 'POST' ? await req.formData().catch(() => null) : null
  const token = String(form?.get('t') ?? url.searchParams.get('t') ?? '')
  const found = await chatByToken(env, token)
  if (!found) return page('Chat not found', `<p>This chat link is not valid or has been removed. Write to <a href="mailto:${esc(env.ALERT_EMAIL)}">${esc(env.ALERT_EMAIL)}</a> if you need help.</p>`, 404)
  const { chat, side } = found
  const q = await inquiry(env, chat.inquiry_id)
  if (!q) return page('Chat not found', '<p>This chat is no longer available.</p>', 404)

  if (path === '/chat/photo') {
    if (!q.photo_key) return new Response('Not found', { status: 404 })
    const obj = await env.PHOTOS.get(q.photo_key)
    return obj ? new Response(obj.body, { headers: { 'Content-Type': obj.httpMetadata?.contentType ?? 'image/webp', ...chatHeaders, 'X-Content-Type-Options': 'nosniff' } }) : new Response('Not found', { status: 404 })
  }
  if (path === '/chat/api') {
    if (req.method === 'POST') {
      const err = await addChatMessage(env, ctx, url.origin, chat, side, form?.get('body'))
      if (err) return json({ error: err }, 400, chatHeaders)
    }
    const after = Number(url.searchParams.get('after') ?? form?.get('after') ?? 0) || 0
    const { results } = await env.DB.prepare(`SELECT * FROM chat_messages WHERE chat_id = ? AND id > ? ORDER BY id LIMIT 500`).bind(chat.id, after).all<ChatMessage>()
    if (results.length) await env.DB.prepare(`UPDATE chats SET ${side}_seen_at = ? WHERE id = ?`).bind(now(), chat.id).run()
    const fresh = await env.DB.prepare(`SELECT status FROM chats WHERE id = ?`).bind(chat.id).first<{ status: string }>()
    return json({ messages: publicMessages(results), status: fresh?.status ?? chat.status }, 200, chatHeaders)
  }
  // Without JavaScript the form posts here and comes back to the page.
  let error = ''
  if (req.method === 'POST') {
    error = (await addChatMessage(env, ctx, url.origin, chat, side, form?.get('body'))) ?? ''
    if (!error) return new Response(null, { status: 303, headers: { Location: `/chat?t=${token}#end`, ...chatHeaders } })
  }
  await env.DB.prepare(`UPDATE chats SET ${side}_seen_at = ? WHERE id = ?`).bind(now(), chat.id).run()
  const { results } = await env.DB.prepare(`SELECT * FROM chat_messages WHERE chat_id = ? ORDER BY id LIMIT 1000`).bind(chat.id).all<ChatMessage>()
  const card = (await cardList(env))?.get(q.card_id)
  return new Response(chatPage({ q, card, side, chat, token, messages: results, error }), { status: error ? 400 : 200, headers: { 'Content-Type': 'text/html; charset=utf-8', ...chatHeaders } })
}

function chatPage(o: { q: Sides; card: CardInfo | undefined; side: ChatSide; chat: ChatRow; token: string; messages: ChatMessage[]; error: string }) {
  const { q, card, side, chat, token } = o
  const label = card?.label ?? q.card_id
  const me = side === 'buyer' ? q.buyer_name : q.seller_name
  const them = side === 'buyer' ? q.seller_name : q.buyer_name
  const money = (c: number | null) => centsText(c, q.currency, '')
  const facts: [string, string][] = q.kind === 'quote'
    ? [['Condition', q.listing_text ?? ''], ['Listed at', money(q.price_cents) || 'Price on request'], ...(q.offer_cents !== null ? [['Buyer offered', money(q.offer_cents)] as [string, string]] : [])]
    : [['Wanted', q.wanted_text ?? ''], ...(q.offer_cents !== null ? [['Seller’s price', money(q.offer_cents)] as [string, string]] : [])]
  const author = (a: string) => a === 'opgrails' ? 'OPGrails' : a === side ? 'You' : a === 'buyer' ? `${q.buyer_name} (buyer)` : `${q.seller_name} (seller)`
  const bubble = (m: ChatMessage) => `<li class="m ${m.author === 'opgrails' ? 'sys' : m.author === side ? 'me' : 'them'}" data-id="${m.id}"><b>${esc(author(m.author))}</b><span>${esc(m.body)}</span><time datetime="${m.created_at}">${esc(new Date(m.created_at).toUTCString().slice(5, 22))} UTC</time></li>`
  const closed = chat.status !== 'open'
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">
<title>Chat: ${esc(label)} · OPGrails</title>
<style>
:root{--ink:#1d2330;--quiet:#5f6675;--line:#e2e4ea;--bg:#f6f7f9;--buyer:#2a62c9;--seller:#1f8a46;--gold:#b8860b}
*{box-sizing:border-box}body{margin:0;font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:var(--ink);background:var(--bg)}
header{background:#0d2a4a;color:#fff;padding:10px 16px;display:flex;align-items:center;gap:10px}header a{color:#fff;text-decoration:none;font-weight:700}header a span{color:#e8b43c}header small{margin-left:auto;color:#c9d3e0}
.wrap{max-width:820px;margin:0 auto;padding:16px;display:grid;grid-template-columns:240px 1fr;gap:16px;align-items:start}
.card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px;position:sticky;top:12px}
.card .imgs{display:grid;grid-template-columns:1fr 1fr;gap:6px}.card img{width:100%;border-radius:6px;background:var(--bg);border:1px solid var(--line)}.card .imgs img:only-child{grid-column:1/-1}
.card h1{font-size:16px;margin:10px 0 6px}.card h1 a{color:inherit}.card dl{display:grid;grid-template-columns:max-content 1fr;gap:2px 10px;margin:0;font-size:13.5px}.card dt{color:var(--quiet)}.card dd{margin:0}
.card .desc{font-size:13px;color:var(--quiet);margin:8px 0 0;white-space:pre-wrap}
.who{font-size:13px;margin:10px 0 0;display:grid;gap:4px}.who span{padding:3px 8px;border-radius:6px}.who .buyer{background:#f2f6fe;color:var(--buyer)}.who .seller{background:#f0f9f2;color:var(--seller)}
.chat{background:#fff;border:1px solid var(--line);border-radius:12px;display:flex;flex-direction:column;min-height:70vh}
ol{list-style:none;margin:0;padding:14px;display:flex;flex-direction:column;gap:10px;flex:1;overflow:auto;max-height:68vh}
.m{max-width:85%;padding:8px 12px;border-radius:12px;display:grid;gap:2px;white-space:pre-wrap;word-break:break-word}.m b{font-size:12px}.m time{font-size:11px;color:var(--quiet)}
.m.me{align-self:flex-end;background:${side === 'buyer' ? '#e3ecfc' : '#e0f3e6'}}.m.them{align-self:flex-start;background:${side === 'buyer' ? '#e0f3e6' : '#e3ecfc'}}
.m.sys{align-self:center;background:#fff8e6;border:1px solid #f0d9a0;max-width:95%;font-size:14px}
form{border-top:1px solid var(--line);padding:10px;display:flex;gap:8px;align-items:flex-end}textarea{flex:1;font:inherit;border:1px solid var(--line);border-radius:8px;padding:8px 10px;resize:vertical;min-height:44px}
button{font:inherit;font-weight:600;background:#1f7a4d;color:#fff;border:0;border-radius:8px;padding:10px 18px;cursor:pointer}button[disabled]{opacity:.6}
.err{color:#b3261e;margin:0 10px 8px;font-size:14px}.closed{padding:12px;text-align:center;color:var(--quiet);border-top:1px solid var(--line)}
.tips{font-size:12.5px;color:var(--quiet);margin:10px 0 0}
@media(max-width:700px){.wrap{grid-template-columns:1fr}.card{position:static;display:grid;grid-template-columns:90px 1fr;gap:10px}.card .imgs{grid-template-columns:1fr}.card .imgs img:nth-child(2){display:none}.card h1{margin-top:0}.chat{min-height:60vh}ol{max-height:60vh}}
</style></head><body>
<header><a href="https://opgrails.com/"><span>OP</span>Grails</a><small>Private chat · you are the ${side}</small></header>
<div class="wrap">
<aside class="card">
  <div class="imgs">${q.photo_key ? `<img src="/chat/photo?t=${token}" alt="Seller’s photo">` : ''}${card?.image ? `<img src="${esc(card.image)}" alt="Official image" referrerpolicy="no-referrer">` : ''}</div>
  <div>
  <h1>${card ? `<a href="${esc(card.url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : esc(label)}</h1>
  <dl>${facts.filter(f => f[1]).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
  ${q.listing_desc ? `<p class="desc">${esc(q.listing_desc)}</p>` : ''}
  <div class="who"><span class="buyer">Buyer: ${esc(q.buyer_name)}${side === 'buyer' ? ' (you)' : ''}</span><span class="seller">Seller: ${esc(q.seller_name)}${side === 'seller' ? ' (you)' : ''} · checked by OPGrails</span></div>
  <p class="tips">Meet at a big event if you can, and check the card before paying. OPGrails takes no fee and no responsibility for the deal. <a href="https://opgrails.com/marketplace/" target="_blank" rel="noopener noreferrer">How it works</a></p>
  </div>
</aside>
<section class="chat" aria-label="Chat with ${esc(them)}">
  <ol id="log">${o.messages.map(bubble).join('')}</ol><span id="end"></span>
  ${closed ? '<p class="closed">This chat has been closed by OPGrails. Write to info@opgrails.com if you need it reopened.</p>' : `
  ${o.error ? `<p class="err" role="alert">${esc(o.error)}</p>` : '<p class="err" role="alert" hidden></p>'}
  <form method="post" action="/chat" id="f"><input type="hidden" name="t" value="${token}">
    <textarea name="body" rows="2" maxlength="${CHAT_MSG_MAX}" required placeholder="Write to ${esc(them)}…" aria-label="Message"></textarea><button>Send</button></form>`}
</section>
</div>
<script>
(() => {
  const T = ${JSON.stringify(token)}, SIDE = ${JSON.stringify(side)}, NAMES = ${JSON.stringify({ buyer: q.buyer_name, seller: q.seller_name }).replace(/</g, '\\u003c')}
  const log = document.getElementById('log'), f = document.getElementById('f'), err = document.querySelector('.err')
  const last = () => Number(log.lastElementChild?.dataset.id || 0)
  const who = a => a === 'opgrails' ? 'OPGrails' : a === SIDE ? 'You' : NAMES[a] + ' (' + a + ')'
  const add = m => {
    if (log.querySelector('[data-id="' + m.id + '"]')) return
    const li = document.createElement('li'); li.className = 'm ' + (m.author === 'opgrails' ? 'sys' : m.author === SIDE ? 'me' : 'them'); li.dataset.id = m.id
    const b = document.createElement('b'); b.textContent = who(m.author); const s = document.createElement('span'); s.textContent = m.body
    const t = document.createElement('time'); t.textContent = new Date(m.at).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    li.append(b, s, t); log.append(li)
  }
  for (const t of log.querySelectorAll('time')) t.textContent = new Date(t.getAttribute('datetime')).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  const down = () => { log.scrollTop = log.scrollHeight }
  down()
  const sync = async (fd) => {
    const r = await fetch('/chat/api?t=' + T + '&after=' + last(), fd ? { method: 'POST', body: fd } : {})
    const out = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(out.error || 'Could not send. Please try again.')
    const near = log.scrollHeight - log.scrollTop - log.clientHeight < 80
    out.messages.forEach(add); if (fd || near) down()
    if (out.status !== 'open' && f) location.reload()
  }
  setInterval(() => { if (!document.hidden) sync().catch(() => {}) }, 8000)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync().catch(() => {}) })
  if (!f) return
  const ta = f.querySelector('textarea'), btn = f.querySelector('button')
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) f.requestSubmit() })
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (!ta.value.trim()) return
    btn.disabled = true; err.hidden = true
    try { const fd = new FormData(); fd.set('body', ta.value); await sync(fd); ta.value = '' }
    catch (x) { err.textContent = x.message; err.hidden = false }
    btn.disabled = false; ta.focus()
  })
})()
</script>
</body></html>`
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
    const stmt = env.DB.prepare(`SELECT l.*, (SELECT COUNT(*) FROM listings o WHERE o.seller_email = l.seller_email AND o.id != l.id) AS other_listings, ${VERIFIED('l.seller_email')}
      FROM listings l ${where} ORDER BY ${status === 'pending' ? 'l.confirmed_at ASC' : 'l.created_at DESC'} LIMIT 200`)
    const { results } = await (status === 'all' ? stmt : stmt.bind(status)).all()
    const counts = await env.DB.prepare(`SELECT status, COUNT(*) AS n FROM listings GROUP BY status`).all<{ status: string; n: number }>()
    return json({ listings: results, counts: Object.fromEntries(counts.results.map(r => [r.status, r.n])), admin })
  }
  if (req.method === 'GET' && path === 'inquiries') {
    const status = url.searchParams.get('status') ?? 'open'
    const where = status === 'all' ? '' : status === 'open' ? `WHERE i.status IN ('new', 'replied')` : 'WHERE i.status = ?'
    const stmt = env.DB.prepare(`${INQ_SELECT} ${where} ORDER BY i.created_at DESC LIMIT 200`)
    const results: (Sides & { messages?: unknown[] })[] = (await (status === 'all' || status === 'open' ? stmt : stmt.bind(status)).all<Record<string, unknown>>()).results.map(sides)
    const ids = results.map(r => r.id)
    const msgs = ids.length ? (await env.DB.prepare(`SELECT id, inquiry_id, to_role, to_email, subject, body, admin_email, ok, created_at, direction FROM messages WHERE inquiry_id IN (${ids.map(() => '?').join(',')}) ORDER BY created_at`).bind(...ids).all()).results : []
    for (const r of results) r.messages = msgs.filter(m => (m as { inquiry_id: string }).inquiry_id === r.id)
    const chats = ids.length ? (await env.DB.prepare(`SELECT * FROM chats WHERE inquiry_id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all<ChatRow>()).results : []
    const chatMsgs = chats.length ? (await env.DB.prepare(`SELECT * FROM chat_messages WHERE chat_id IN (${chats.map(() => '?').join(',')}) ORDER BY id`).bind(...chats.map(c => c.id)).all<ChatMessage>()).results : []
    for (const r of results as (Sides & { chat?: unknown })[]) {
      const c = chats.find(x => x.inquiry_id === r.id)
      if (c) r.chat = { id: c.id, status: c.status, created_at: c.created_at, verified_by: c.verified_by, last_message_at: c.last_message_at, buyer_seen_at: c.buyer_seen_at, seller_seen_at: c.seller_seen_at,
        buyer_link: chatLink(url.origin, c.buyer_token), seller_link: chatLink(url.origin, c.seller_token), messages: publicMessages(chatMsgs.filter(m => m.chat_id === c.id)) }
    }
    const emails = [...new Set(results.flatMap(r => [r.buyer_email, r.seller_email]).filter(e => e && e !== 'deleted'))]
    const ver = new Set(emails.length ? (await env.DB.prepare(`SELECT email FROM verified_users WHERE email IN (${emails.map(() => '?').join(',')})`).bind(...emails).all<{ email: string }>()).results.map(r => r.email) : [])
    for (const r of results as (Sides & { buyer_verified?: boolean; seller_verified?: boolean })[]) { r.buyer_verified = ver.has(r.buyer_email); r.seller_verified = ver.has(r.seller_email) }
    const counts = await env.DB.prepare(`SELECT status, COUNT(*) AS n FROM inquiries GROUP BY status`).all<{ status: string; n: number }>()
    return json({ inquiries: results, counts: Object.fromEntries(counts.results.map(r => [r.status, r.n])) })
  }
  if (req.method === 'GET' && path === 'wanted') {
    const status = url.searchParams.get('status') ?? 'pending'
    const where = status === 'all' ? '' : status === 'closed' ? `WHERE w.status IN ('found', 'expired', 'rejected', 'removed')` : 'WHERE w.status = ?'
    const stmt = env.DB.prepare(`SELECT w.*, ${VERIFIED('w.buyer_email')}, (SELECT COUNT(*) FROM inquiries i WHERE i.wanted_id = w.id) AS offers,
      (SELECT COUNT(*) FROM listings l WHERE l.card_id = w.card_id AND l.status = 'live') AS live_listings
      FROM wanted w ${where} ORDER BY ${status === 'pending' ? 'w.confirmed_at ASC' : 'w.created_at DESC'} LIMIT 200`)
    const { results } = await (status === 'all' || status === 'closed' ? stmt : stmt.bind(status)).all()
    const counts = await env.DB.prepare(`SELECT status, COUNT(*) AS n FROM wanted GROUP BY status`).all<{ status: string; n: number }>()
    return json({ wanted: results, counts: Object.fromEntries(counts.results.map(r => [r.status, r.n])) })
  }
  if (req.method === 'GET' && path === 'users') {
    const filter = url.searchParams.get('filter') ?? 'all'
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase().slice(0, 80)
    const { results } = await env.DB.prepare(`WITH acts AS (
        SELECT seller_email AS email, seller_name AS name, 'listing' AS kind, status, created_at FROM listings WHERE seller_email != 'deleted'
        UNION ALL SELECT buyer_email, buyer_name, 'wanted', status, created_at FROM wanted WHERE buyer_email != 'deleted'
        UNION ALL SELECT buyer_email, buyer_name, kind, status, created_at FROM inquiries WHERE buyer_email != 'deleted'
        UNION ALL SELECT email, NULL, 'none', NULL, verified_at FROM verified_users
        UNION ALL SELECT value, NULL, 'none', NULL, created_at FROM blocked WHERE value LIKE '%@%'),
      users AS (SELECT email, MIN(created_at) AS first_seen, MAX(CASE WHEN kind != 'none' THEN created_at END) AS last_seen,
        SUM(kind = 'listing') AS listings, SUM(kind = 'listing' AND status = 'live') AS live, SUM(kind = 'listing' AND status = 'sold') AS sold,
        SUM(kind = 'wanted') AS wanted, SUM(kind = 'quote') AS quotes, SUM(kind = 'offer') AS offers,
        (SELECT name FROM acts a2 WHERE a2.email = acts.email AND a2.name IS NOT NULL ORDER BY a2.created_at DESC LIMIT 1) AS name
        FROM acts GROUP BY email)
      SELECT u.*, v.verified_at, v.verified_by, v.note, b.created_at AS blocked_at, b.reason AS blocked_reason
      FROM users u LEFT JOIN verified_users v ON v.email = u.email LEFT JOIN blocked b ON b.value = u.email
      WHERE (? = '' OR u.email LIKE ? OR LOWER(COALESCE(u.name, '')) LIKE ?)
        AND (? = 'all' OR (? = 'verified' AND v.email IS NOT NULL) OR (? = 'blocked' AND b.value IS NOT NULL))
      ORDER BY COALESCE(u.last_seen, u.first_seen) DESC LIMIT 500`)
      .bind(q, `%${q}%`, `%${q}%`, filter, filter, filter).all()
    return json({ users: results })
  }
  if (req.method === 'GET' && path === 'users/activity') {
    const email = (url.searchParams.get('email') ?? '').trim().toLowerCase()
    const listings = (await env.DB.prepare(`SELECT id, card_id, status, price_cents, currency, created_at FROM listings WHERE seller_email = ? ORDER BY created_at DESC LIMIT 100`).bind(email).all()).results
    const wanted = (await env.DB.prepare(`SELECT id, card_id, status, max_price_cents, currency, created_at FROM wanted WHERE buyer_email = ? ORDER BY created_at DESC LIMIT 100`).bind(email).all()).results
    const sent = (await env.DB.prepare(`${INQ_SELECT} WHERE i.buyer_email = ? ORDER BY i.created_at DESC LIMIT 100`).bind(email).all<Record<string, unknown>>()).results.map(sides)
      .map(q => ({ id: q.id, kind: q.kind, card_id: q.card_id, status: q.status, offer_cents: q.offer_cents, currency: q.currency, created_at: q.created_at }))
    return json({ listings, wanted, sent })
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

  if (path === 'users/verify' || path === 'users/unverify') {
    if (!(await setVerified(env, admin, String(body.email ?? ''), path === 'users/verify', String(body.note ?? '').trim().slice(0, 300)))) return json({ error: 'Not a valid email' }, 400)
    return json({ ok: true })
  }
  if (path === 'users/unblock') {
    const value = String(body.value ?? '').trim().toLowerCase()
    await env.DB.prepare(`DELETE FROM blocked WHERE value = ?`).bind(value).run()
    await log(env, admin, 'unblock', value)
    return json({ ok: true })
  }
  if (path === 'users/email') {
    const to = String(body.email ?? '').trim().toLowerCase()
    const subject = String(body.subject ?? '').replace(/\s+/g, ' ').trim().slice(0, 200)
    const text = String(body.body ?? '').replace(/\r/g, '').trim().slice(0, 5000)
    if (!EMAIL_RE.test(to) || !subject || !text) return json({ error: 'Please fill in the subject and the message.' }, 400)
    const ok = await sendMail(env, to, subject, `<div style="white-space:pre-wrap">${esc(text)}</div>`, env.ALERT_EMAIL)
    await log(env, admin, 'email user', to, { subject, ok })
    return ok ? json({ ok: true }) : json({ error: 'The mail service refused it. Please try again.' }, 502)
  }

  const v = path.match(/^inquiries\/([0-9a-f]{16})\/verify$/)
  if (v) {
    const q = await inquiry(env, v[1])
    if (!q) return json({ error: 'Not found' }, 404)
    if (q.buyer_email === 'deleted' || q.seller_email === 'deleted') return json({ error: 'The contact details of one side were deleted, so a chat can’t be opened.' }, 400)
    if (q.status === 'spam') return json({ error: 'This request is marked as spam.' }, 400)
    const chat = await openChat(env, url.origin, admin, q, String(body.note ?? '').replace(/\r/g, '').trim().slice(0, CHAT_MSG_MAX))
    return json({ ok: true, chat: chat.id })
  }
  const cm = path.match(/^chats\/([0-9a-f]{16})\/(message|close|reopen)$/)
  if (cm) {
    const chat = await env.DB.prepare(`SELECT * FROM chats WHERE id = ?`).bind(cm[1]).first<ChatRow>()
    if (!chat) return json({ error: 'Not found' }, 404)
    if (cm[2] === 'message') {
      const err = await addChatMessage(env, ctx, url.origin, chat, 'opgrails', body.body)
      if (err) return json({ error: err }, 400)
      await log(env, admin, 'chat message', chat.inquiry_id)
    } else {
      const open = cm[2] === 'reopen'
      await env.DB.prepare(`UPDATE chats SET status = ?, closed_at = ? WHERE id = ?`).bind(open ? 'open' : 'closed', open ? null : now(), chat.id).run()
      await log(env, admin, open ? 'chat reopened' : 'chat closed', chat.inquiry_id)
    }
    return json({ ok: true })
  }

  const e = path.match(/^inquiries\/([0-9a-f]{16})\/email$/)
  if (e) {
    const to = body.to === 'seller' ? 'seller' : 'buyer'
    const subject = String(body.subject ?? '').replace(/\s+/g, ' ').trim().slice(0, 200)
    const text = String(body.body ?? '').replace(/\r/g, '').trim().slice(0, 5000)
    if (!subject || text.length < 2) return json({ error: 'Please write a subject and a message' }, 400)
    const q = await inquiry(env, e[1])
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
    // Answering whoever wrote in moves a new request to replied.
    if ((to === 'buyer') === (q.kind === 'quote') && q.status === 'new') await env.DB.prepare(`UPDATE inquiries SET status = 'replied' WHERE id = ?`).bind(e[1]).run()
    await log(env, admin, `email ${to}`, e[1], { subject })
    return json({ ok: true })
  }

  const wm = path.match(/^wanted\/([0-9a-f]{16})\/(approve|reject|update)$/)
  if (wm) {
    const [, id, action] = wm
    const w = await env.DB.prepare(`SELECT * FROM wanted WHERE id = ?`).bind(id).first<WantedRow>()
    if (!w) return json({ error: 'Request not found' }, 404)
    const card = (await cardList(env))?.get(w.card_id)
    const label = card?.label ?? w.card_id
    if (action === 'approve') {
      if (!['pending', 'rejected', 'removed', 'expired', 'found'].includes(w.status)) return json({ error: `Can't approve a request that is ${w.status}` }, 400)
      const t = now()
      await env.DB.prepare(`UPDATE wanted SET status = 'live', approved_at = ?, expires_at = ?, reject_reason = NULL WHERE id = ?`).bind(t, addDays(t, Number(env.LISTING_DAYS) || 60), id).run()
      await log(env, admin, 'approve wanted', id)
      if (w.status === 'pending') ctx.waitUntil(sendMail(env, w.buyer_email, 'Your OPGrails card request is live',
        `<p>Hi ${esc(w.buyer_name)},</p><p>Your request for <b>${esc(label)}</b> is now live${card ? ` on <a href="${esc(card.url)}">its card page</a>` : ''}. When a seller has one, we'll get in touch with you.</p><p>It stays up for ${Number(env.LISTING_DAYS) || 60} days. Reply to this email if you find the card elsewhere or want to change it.</p><p>OPGrails</p>`, env.ALERT_EMAIL))
      return json({ ok: true })
    }
    if (action === 'reject') {
      const reason = String(body.reason ?? '').trim().slice(0, 500)
      if (!reason) return json({ error: 'Please give a reason' }, 400)
      await env.DB.prepare(`UPDATE wanted SET status = 'rejected', reject_reason = ? WHERE id = ?`).bind(reason, id).run()
      await log(env, admin, 'reject wanted', id, { reason })
      if (body.notify !== false) ctx.waitUntil(sendMail(env, w.buyer_email, 'About your OPGrails card request',
        `<p>Hi ${esc(w.buyer_name)},</p><p>We couldn't publish your request for <b>${esc(label)}</b>:</p><p>${esc(reason)}</p><p>You're welcome to post it again from the card's page. Reply to this email with any questions.</p><p>OPGrails</p>`, env.ALERT_EMAIL))
      return json({ ok: true })
    }
    const sets: string[] = [], vals: unknown[] = [], changed: Record<string, unknown> = {}
    const put = (col: string, v: unknown) => { sets.push(`${col} = ?`); vals.push(v); changed[col] = v }
    if (typeof body.note === 'string') put('note', body.note.trim().slice(0, 200) || null)
    if (typeof body.buyer_name === 'string') put('buyer_name', body.buyer_name.trim().slice(0, 40))
    if (typeof body.admin_notes === 'string') put('admin_notes', body.admin_notes.slice(0, 2000))
    if (body.max_price !== undefined) {
      const p = body.max_price === null || body.max_price === '' ? null : Number(body.max_price)
      if (p !== null && (!Number.isFinite(p) || p <= 0)) return json({ error: 'Bad price' }, 400)
      put('max_price_cents', p === null ? null : Math.round(p * 100))
    }
    if (typeof body.currency === 'string') { if (!CURRENCIES.includes(body.currency)) return json({ error: 'Bad currency' }, 400); put('currency', body.currency) }
    if (typeof body.status === 'string') { if (!WANTED_STATUSES.includes(body.status) || body.status === 'unverified') return json({ error: 'Bad status' }, 400); put('status', body.status) }
    if (typeof body.extend_days === 'number' && body.extend_days > 0 && body.extend_days <= 365) put('expires_at', addDays(w.expires_at && w.expires_at > now() ? w.expires_at : now(), body.extend_days))
    if (!sets.length) return json({ error: 'Nothing to change' }, 400)
    await env.DB.prepare(`UPDATE wanted SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, id).run()
    await log(env, admin, 'update wanted', id, changed)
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
  await env.DB.prepare(`UPDATE wanted SET status = 'expired' WHERE status = 'live' AND expires_at < ?`).bind(t).run()
  await env.DB.prepare(`DELETE FROM wanted WHERE status = 'unverified' AND created_at < ?`).bind(addDays(t, -2)).run()
  await env.DB.prepare(`UPDATE wanted SET buyer_email = 'deleted', buyer_phone = NULL, private_comments = NULL, ip_hash = NULL, confirm_token = NULL
    WHERE status IN ('found', 'expired', 'rejected', 'removed') AND buyer_email != 'deleted' AND COALESCE(expires_at, created_at) < ?`).bind(addDays(t, -KEEP_DAYS)).run()
  await env.DB.prepare(`UPDATE messages SET to_email = 'deleted' WHERE to_email != 'deleted' AND created_at < ?`).bind(addDays(t, -KEEP_DAYS)).run()
  // Chats quiet for about 6 months: close them and delete the messages.
  const old = addDays(t, -KEEP_DAYS)
  await env.DB.prepare(`DELETE FROM chat_messages WHERE chat_id IN (SELECT id FROM chats WHERE COALESCE(last_message_at, created_at) < ?)`).bind(old).run()
  await env.DB.prepare(`UPDATE chats SET status = 'closed', closed_at = COALESCE(closed_at, ?) WHERE status = 'open' AND COALESCE(last_message_at, created_at) < ?`).bind(t, old).run()
}

// ---------- router ----------

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url)
    const path = url.pathname
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors(req, env), 'Access-Control-Max-Age': '86400' } })
    try {
      if (path === '/api/market' && req.method === 'GET') return await listAll(req, env)
      if (path === '/api/listings' && req.method === 'GET') return await listForCard(req, env)
      if (path === '/api/listings' && req.method === 'POST') return await submitListing(req, env, ctx)
      if (path === '/api/inquiries' && req.method === 'POST') return await submitInquiry(req, env, ctx)
      if (path === '/api/wanted' && req.method === 'POST') return await submitWanted(req, env, ctx)
      if (path === '/api/offers' && req.method === 'POST') return await submitOffer(req, env, ctx)
      if (path === '/reply' && (req.method === 'GET' || req.method === 'POST')) return await replyPage(req, env, ctx)
      if ((path === '/chat' || path === '/chat/api') && (req.method === 'GET' || req.method === 'POST')) return await chatRoute(req, env, ctx, path)
      if (path === '/chat/photo' && req.method === 'GET') return await chatRoute(req, env, ctx, path)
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
