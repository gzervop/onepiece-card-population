// "Available for sale": collectors' listings for one card, and the form to list a copy.
// The listings live in the marketplace API (marketplace/, a Cloudflare Worker), not in this static site.
// Without VITE_MARKET_API set, nothing here renders, so the site works the same as before.
import { useEffect, useRef, useState } from 'react'

const API = (import.meta.env.VITE_MARKET_API as string | undefined)?.replace(/\/$/, '') ?? ''
/** Cloudflare Turnstile site key (public) of the "OPGrails listings" widget, which allows opgrails.com and localhost. */
const TURNSTILE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || '0x4AAAAAAGlAnkMr7afKRN-8'
const CONTACT = 'info@opgrails.com'
const OPEN_KEY = 'opg-market'
/**
 * Listing is open to everyone once VITE_MARKET_OPEN=1. Before that (soft launch), only on browsers that
 * opened the site once with ?market=1 (?market=0 turns it off again).
 */
const listingOpen = () => {
  if (import.meta.env.VITE_MARKET_OPEN === '1') return true
  try {
    const q = new URLSearchParams(location.search).get('market')
    if (q === '1') localStorage.setItem(OPEN_KEY, '1')
    if (q === '0') localStorage.removeItem(OPEN_KEY)
    return localStorage.getItem(OPEN_KEY) === '1'
  } catch { return false }
}

interface Listing {
  id: string; photo: string; description: string; condition: 'raw' | 'graded'; grader: string | null; grade: string | null
  price: number | null; currency: string; seller: string; listedAt: string
}

const money = (n: number, cur: string) => n.toLocaleString('en-GB', { style: 'currency', currency: cur, maximumFractionDigits: n % 1 ? 2 : 0 })

export function ForSale({ cardId, cardLabel }: { cardId: string; cardLabel: string }) {
  const [data, setData] = useState<{ card: string; listings: Listing[] } | null>(null)
  const listings = data?.card === cardId ? data.listings : null
  const [form, setForm] = useState(false)
  const [open] = useState(listingOpen)
  useEffect(() => {
    if (!API) return
    let live = true
    fetch(`${API}/api/listings?card=${encodeURIComponent(cardId)}`).then(r => r.ok ? r.json() : { listings: [] })
      .then((d: { listings: Listing[] }) => { if (live) setData({ card: cardId, listings: d.listings }) }).catch(() => { if (live) setData({ card: cardId, listings: [] }) })
    return () => { live = false }
  }, [cardId])
  if (!API || (!open && !listings?.length)) return null
  return (
    <section className="d-sec market">
      <h3>Available for sale</h3>
      {listings?.length ? (
        <ul className="mk-list">
          {listings.map(l => (
            <li key={l.id} className="mk-item">
              <a className="mk-photo" href={l.photo} target="_blank" rel="noreferrer"><img src={l.photo} alt={`${cardLabel}, photo from the seller`} loading="lazy" /></a>
              <div className="mk-body">
                <div className="mk-top">
                  <span className="mk-price">{l.price === null ? 'Price on request' : money(l.price, l.currency)}</span>
                  <span className="mk-cond">{l.condition === 'graded' ? `${l.grader} ${l.grade}` : 'Raw'}</span>
                </div>
                <p className="mk-desc">{l.description}</p>
                <p className="mk-meta">Listed by {l.seller} · {new Date(l.listedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                <a className="shop shop-direct mk-quote" data-umami-event="Get Quote" data-umami-event-card={cardLabel}
                  href={`mailto:${CONTACT}?subject=${encodeURIComponent(`Quote for listing ${l.id}: ${cardLabel}`)}&body=${encodeURIComponent(`Hi OPGrails,\n\nI'm interested in this listing (${l.id}, ${cardLabel}).\n\nMy question or offer:\n\n`)}`}>Get Quote</a>
              </div>
            </li>
          ))}
        </ul>
      ) : listings ? <p className="mk-none">No copies listed right now.</p> : <p className="mk-none">Loading…</p>}
      {open && <button className="shop mk-add" onClick={() => setForm(true)}>List your copy</button>}
      {open && <p className="shop-q">Listed by collectors and checked by us before they appear. Buyers contact OPGrails, never the seller directly.</p>}
      {form && <ListingForm cardId={cardId} cardLabel={cardLabel} onClose={() => setForm(false)} />}
    </section>
  )
}

// ---------- the seller's form ----------

declare global { interface Window { turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void; remove: (id: string) => void } } }
let turnstileLoad: Promise<void> | null = null
const loadTurnstile = () => turnstileLoad ??= new Promise((ok, fail) => {
  const s = document.createElement('script')
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  s.async = true; s.onload = () => ok(); s.onerror = () => { turnstileLoad = null; fail(new Error('spam check')) }
  document.head.append(s)
})

/** Shrinks the photo to at most 1600 px and re-encodes it, which also drops location and camera data. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  bmp.close()
  const blob = await new Promise<Blob | null>(r => c.toBlob(r, 'image/webp', 0.86))
  // Older Safari can't write WebP: fall back to JPEG.
  return blob && blob.type === 'image/webp' ? blob : await new Promise<Blob>((r, f) => c.toBlob(b => b ? r(b) : f(new Error('encode')), 'image/jpeg', 0.88))
}

function ListingForm({ cardId, cardLabel, onClose }: { cardId: string; cardLabel: string; onClose: () => void }) {
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null)
  const [graded, setGraded] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [desc, setDesc] = useState('')
  const ts = useRef<HTMLDivElement>(null)
  const tsId = useRef<string | null>(null)

  useEffect(() => {
    // Escape closes this form only, not the card behind it.
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    window.addEventListener('keydown', k, true)
    return () => window.removeEventListener('keydown', k, true)
  }, [onClose])
  useEffect(() => {
    let gone = false
    loadTurnstile().then(() => { if (!gone && ts.current && window.turnstile) tsId.current = window.turnstile.render(ts.current, { sitekey: TURNSTILE_KEY, size: 'flexible' }) })
      .catch(() => setError('The spam check could not load. Please check your connection and try again.'))
    return () => { gone = true; if (tsId.current) window.turnstile?.remove(tsId.current) }
  }, [])
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url) }, [photo])

  async function pick(f: File | undefined) {
    setError('')
    if (!f) return
    if (f.size > 25 * 1024 * 1024) { setError('That photo is too large. Please pick one under 25 MB.'); return }
    try { const blob = await shrink(f); setPhoto({ blob, url: URL.createObjectURL(blob) }) }
    catch { setError('We couldn’t read that photo. Please use a JPG or PNG (on iPhone, choose “Most Compatible” or take a screenshot).') }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    if (!photo) { setError('Please add a photo of your card.'); return }
    const fd = new FormData(e.currentTarget)
    fd.set('cardId', cardId)
    fd.set('photo', photo.blob, photo.blob.type === 'image/webp' ? 'photo.webp' : 'photo.jpg')
    setBusy(true)
    try {
      const r = await fetch(`${API}/api/listings`, { method: 'POST', body: fd })
      const out = await r.json().catch(() => ({ error: 'Something went wrong. Please try again.' }))
      if (!r.ok) { setError(out.error ?? 'Something went wrong. Please try again.'); if (tsId.current) window.turnstile?.reset(tsId.current) }
      else setDone(true)
    } catch { setError('Could not reach OPGrails. Please check your connection and try again.') }
    finally { setBusy(false) }
  }

  return (
    <div className="overlay mk-overlay" onClick={e => { e.stopPropagation(); onClose() }}>
      <div className="mk-sheet" role="dialog" aria-modal="true" aria-labelledby="mk-t" onClick={e => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <h2 id="mk-t">List your copy</h2>
        <p className="mk-card">{cardLabel}</p>
        {done ? (
          <div className="mk-done">
            <p><b>Almost there: check your email.</b></p>
            <p>We sent you a link to confirm your address. After that we review your listing by hand, usually within a day, and email you when it’s live.</p>
            <button className="shop" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mk-form">
            <fieldset>
              <legend>Shown on the listing</legend>
              <label className="mk-file">
                {photo ? <img src={photo.url} alt="Your photo" /> : <span>Add a photo of your card<small>One clear photo of the front, taken by you</small></span>}
                <input type="file" accept="image/*" onChange={e => pick(e.target.files?.[0])} />
              </label>
              <label>Description <small>{desc.length}/280</small>
                <textarea name="description" required minLength={10} maxLength={280} rows={3} value={desc} onChange={e => setDesc(e.target.value)} placeholder="Condition, language, centering, anything a buyer should know" />
              </label>
              <div className="mk-row">
                <label>Condition
                  <select name="condition" onChange={e => setGraded(e.target.value === 'graded')}><option value="raw">Raw (not graded)</option><option value="graded">Graded</option></select>
                </label>
                {graded && <label>Company<select name="grader" required>{['PSA', 'BGS', 'CGC', 'ARS', 'SGC', 'Other'].map(g => <option key={g}>{g}</option>)}</select></label>}
                {graded && <label>Grade<input name="grade" required maxLength={10} placeholder="10" /></label>}
              </div>
              <div className="mk-row">
                <label>Price estimate<input name="price" inputMode="decimal" placeholder="Empty = price on request" /></label>
                <label>Currency<select name="currency"><option>EUR</option><option>USD</option><option>GBP</option></select></label>
              </div>
              <label>Your name or nickname<input name="name" required minLength={2} maxLength={40} autoComplete="nickname" /></label>
            </fieldset>
            <fieldset className="mk-private">
              <legend>Only for OPGrails, never shown</legend>
              <label>Email<input name="email" type="email" required maxLength={120} autoComplete="email" /></label>
              <label>Phone <small>optional</small><input name="phone" type="tel" maxLength={30} autoComplete="tel" /></label>
              <label>Comments for us <small>optional</small><textarea name="comments" maxLength={1000} rows={2} placeholder="Lowest price, shipping, best way to reach you" /></label>
            </fieldset>
            <label className="mk-consent"><input type="checkbox" name="consent" value="yes" required /> I own this card. OPGrails may show the listing and share my contact details with a buyer once I agree to a sale. Contact details are deleted 6 months after the listing ends.</label>
            <div ref={ts} className="mk-ts" />
            {error && <p className="mk-error" role="alert">{error}</p>}
            <button className="shop shop-direct mk-submit" disabled={busy}>{busy ? 'Sending…' : 'Send for review'}</button>
          </form>
        )}
      </div>
    </div>
  )
}
