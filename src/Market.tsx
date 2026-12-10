// "Available for sale": collectors' listings for one card, and the form to list a copy.
// The listings live in the marketplace API (marketplace/, a Cloudflare Worker), not in this static site.
// Without VITE_MARKET_API set, nothing here renders, so the site works the same as before.
import { useEffect, useRef, useState } from 'react'

const API = (import.meta.env.VITE_MARKET_API as string | undefined)?.replace(/\/$/, '') ?? ''
/** Cloudflare Turnstile site key (public) of the "OPGrails listings" widget, which allows opgrails.com and localhost. */
const TURNSTILE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || '0x4AAAAAAGlAnkMr7afKRN-8'
const OPEN_KEY = 'opg-market'
/** The "How the marketplace works" page (scripts/site-pages.ts), from the site root. */
const HOW_URL = new URL(/* @vite-ignore */ '../marketplace/', import.meta.url).pathname
const SALE_URL = new URL(/* @vite-ignore */ '../for-sale/', import.meta.url).pathname
const WANTED_URL = new URL(/* @vite-ignore */ '../wanted/', import.meta.url).pathname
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

export interface Listing {
  id: string; photo: string; description: string; condition: 'raw' | 'graded'; grader: string | null; grade: string | null
  price: number | null; currency: string; seller: string; listedAt: string; verified?: boolean
}

/** A collector's public "Wanted" request for one card. */
export interface Wanted {
  id: string; condition: 'any' | 'raw' | 'graded'; grader: string | null; minGrade: string | null
  maxPrice: number | null; currency: string; note: string; buyer: string; postedAt: string; verified?: boolean
}
const wantedCond = (w: Wanted) => w.condition === 'raw' ? 'Raw' : w.condition === 'graded' ? `${w.grader ?? 'Graded'}${w.minGrade ? ` ${w.minGrade} or better` : ''}` : 'Any condition'
const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

const money = (n: number, cur: string) => n.toLocaleString('en-GB', { style: 'currency', currency: cur, maximumFractionDigits: n % 1 ? 2 : 0 })

/** Live listings and Wanted requests for one card, and whether the "For sale" tab should show at all. */
export function useMarket(cardId: string): { listings: Listing[] | null; wanted: Wanted[]; visible: boolean; open: boolean } {
  const [data, setData] = useState<{ card: string; listings: Listing[]; wanted: Wanted[] } | null>(null)
  const mine = data?.card === cardId ? data : null
  const [open] = useState(listingOpen)
  useEffect(() => {
    if (!API) return
    let live = true
    const empty = { listings: [], wanted: [] }
    fetch(`${API}/api/listings?card=${encodeURIComponent(cardId)}`).then(r => r.ok ? r.json() : empty)
      .then((d: { listings: Listing[]; wanted?: Wanted[] }) => { if (live) setData({ card: cardId, listings: d.listings, wanted: d.wanted ?? [] }) })
      .catch(() => { if (live) setData({ card: cardId, ...empty }) })
    return () => { live = false }
  }, [cardId])
  const listings = mine?.listings ?? null
  const wanted = mine?.wanted ?? []
  return { listings, wanted, open, visible: !!API && (open || !!listings?.length || wanted.length > 0) }
}

/** How many live listings and requests each card has, for the badges on the card tiles. Loaded once per visit. */
export type MarketCounts = Map<string, { sale: number; wanted: number }>
let countsLoad: Promise<MarketCounts> | null = null
export function useMarketCounts(): MarketCounts | null {
  const [counts, setCounts] = useState<MarketCounts | null>(null)
  useEffect(() => {
    if (!API) return
    let live = true
    countsLoad ??= fetch(`${API}/api/market`).then(r => r.ok ? r.json() : { listings: [], wanted: [] })
      .then((d: { listings: { cardId: string }[]; wanted: { cardId: string }[] }) => {
        const m: MarketCounts = new Map()
        const at = (id: string) => { let e = m.get(id); if (!e) m.set(id, e = { sale: 0, wanted: 0 }); return e }
        for (const l of d.listings) at(l.cardId).sale++
        for (const w of d.wanted) at(w.cardId).wanted++
        return m
      }).catch(() => { countsLoad = null; return new Map() })
    countsLoad.then(m => { if (live) setCounts(m) })
    return () => { live = false }
  }, [])
  return counts
}

/** "2 for sale", "1 wanted" under a card tile. */
export function MarketBadges({ n }: { n?: { sale: number; wanted: number } }) {
  if (!n || (!n.sale && !n.wanted)) return null
  return (
    <span className="mk-badges">
      {n.sale > 0 && <span className="mk-b mk-b-sale">{n.sale} for sale</span>}
      {n.wanted > 0 && <span className="mk-b mk-b-want">{n.wanted} wanted</span>}
    </span>
  )
}

/** The Marketplace menu in the site header: the two list pages and How it works. */
export function MarketMenu({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const close = (e: Event) => { if (ref.current?.open && !ref.current.contains(e.target as Node)) ref.current.open = false }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [])
  if (!API) return null
  return (
    <details className={`mk-menu ${className}`} ref={ref}>
      <summary data-umami-event="Marketplace menu">Marketplace <span aria-hidden="true">▾</span></summary>
      <div className="mk-menu-pop">
        <a href={SALE_URL}>Cards for sale</a>
        <a href={WANTED_URL}>Cards wanted</a>
        <a href={HOW_URL}>How it works</a>
      </div>
    </details>
  )
}

const FOOT = <>OPGrails takes no fee. <a href={HOW_URL} data-umami-event="Marketplace how it works">How it works</a></>

/** The card panel's "Buy" tab: copies collectors listed, "Request this card" when none fits, and anything passed as children (the shop links). */
export function BuyTab({ cardId, cardLabel, listings, open, children }: { cardId: string; cardLabel: string; listings: Listing[] | null; open: boolean; children?: React.ReactNode }) {
  const [request, setRequest] = useState(false)
  const [quote, setQuote] = useState<Listing | null>(null)
  return (
    <>
    <section className="d-sec market">
      <h3>Listed by collectors</h3>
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
                <p className="mk-meta">Listed by {l.seller}{l.verified && <span className="mk-ver" title="Checked by OPGrails">✓ Verified seller</span>} · {day(l.listedAt)}</p>
                <button className="shop shop-direct mk-quote" data-umami-event="Get Quote" data-umami-event-card={cardLabel} onClick={() => setQuote(l)}>Get Quote</button>
              </div>
            </li>
          ))}
        </ul>
      ) : listings ? <p className="mk-none">No copies listed right now.</p> : <p className="mk-none">Loading…</p>}
      {open && <div className="mk-actions"><button className="shop mk-add" data-umami-event="Request this card" data-umami-event-card={cardLabel} onClick={() => setRequest(true)}>Request this card</button></div>}
      <p className="shop-q">Checked by us before they appear. Buyers contact OPGrails, never the seller directly. Can't find the one you want? Request it, and sellers can answer through OPGrails. {FOOT} · <a href={SALE_URL}>All cards for sale</a></p>
      {request && <WantedForm cardId={cardId} cardLabel={cardLabel} onClose={() => setRequest(false)} />}
      {quote && <QuoteForm listing={quote} cardLabel={cardLabel} onClose={() => setQuote(null)} />}
    </section>
    {children}
    </>
  )
}

/** The card panel's "Sell" tab: collectors looking for this card, and the button to list a copy. */
export function SellTab({ cardId, cardLabel, wanted, open }: { cardId: string; cardLabel: string; wanted: Wanted[]; open: boolean }) {
  const [form, setForm] = useState(false)
  const [offer, setOffer] = useState<Wanted | null>(null)
  return (
    <section className="d-sec market">
      <h3>Wanted by collectors</h3>
      {wanted.length ? (
        <ul className="mk-list">
          {wanted.map(w => (
            <li key={w.id} className="mk-item mk-want">
              <div className="mk-body">
                <div className="mk-top">
                  <span className="mk-price">{w.maxPrice === null ? 'Open to offers' : `Up to ${money(w.maxPrice, w.currency)}`}</span>
                  <span className="mk-cond">{wantedCond(w)}</span>
                </div>
                {w.note && <p className="mk-desc">{w.note}</p>}
                <p className="mk-meta">Wanted by {w.buyer}{w.verified && <span className="mk-ver" title="Checked by OPGrails">✓ Verified</span>} · {day(w.postedAt)}</p>
                <button className="shop shop-direct mk-quote" data-umami-event="I have one" data-umami-event-card={cardLabel} onClick={() => setOffer(w)}>I have one</button>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="mk-none">Nobody has asked for this card yet.</p>}
      {open && <div className="mk-actions"><button className="shop mk-add" onClick={() => setForm(true)}>List your copy</button></div>}
      <p className="shop-q">Have this card? Answer a collector above with “I have one”, or list your copy for free. {FOOT} · <a href={WANTED_URL}>All cards wanted</a></p>
      {form && <ListingForm cardId={cardId} cardLabel={cardLabel} onClose={() => setForm(false)} />}
      {offer && <OfferForm wanted={offer} cardLabel={cardLabel} onClose={() => setOffer(null)} />}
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

/** Escape closes the open form only, not the card behind it. */
function useEscape(onClose: () => void) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    window.addEventListener('keydown', k, true)
    return () => window.removeEventListener('keydown', k, true)
  }, [onClose])
}

/** Renders the Turnstile spam check into the returned ref; `reset` gets a fresh token after a failed send. */
function useTurnstile(onError: (msg: string) => void) {
  const el = useRef<HTMLDivElement>(null)
  const id = useRef<string | null>(null)
  useEffect(() => {
    let gone = false
    loadTurnstile().then(() => { if (!gone && el.current && window.turnstile) id.current = window.turnstile.render(el.current, { sitekey: TURNSTILE_KEY, size: 'flexible' }) })
      .catch(() => onError('The spam check could not load. Please check your connection and try again.'))
    return () => { gone = true; if (id.current) window.turnstile?.remove(id.current) }
  }, [onError])
  return { el, reset: () => { if (id.current) window.turnstile?.reset(id.current) } }
}

/** Sends a form to the API; returns an error message, or null when it went through. */
async function send(path: string, fd: FormData): Promise<string | null> {
  return (await sendFull(path, fd)).error
}
/** Like send, and also says whether the sender is a verified member (who skips the confirmation email). */
async function sendFull(path: string, fd: FormData): Promise<{ error: string | null; verified: boolean }> {
  try {
    const r = await fetch(`${API}${path}`, { method: 'POST', body: fd })
    const out = await r.json().catch(() => ({ error: 'Something went wrong. Please try again.' }))
    return r.ok ? { error: null, verified: !!out.verified } : { error: out.error ?? 'Something went wrong. Please try again.', verified: false }
  } catch { return { error: 'Could not reach OPGrails. Please check your connection and try again.', verified: false } }
}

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
  const [done, setDone] = useState<false | 'email' | 'verified'>(false)
  const [desc, setDesc] = useState('')
  useEscape(onClose)
  const ts = useTurnstile(setError)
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
    const { error: err, verified } = await sendFull('/api/listings', fd)
    setBusy(false)
    if (err) { setError(err); ts.reset() } else setDone(verified ? 'verified' : 'email')
  }

  return (
    <div className="overlay mk-overlay" onClick={e => { e.stopPropagation(); onClose() }}>
      <div className="mk-sheet" role="dialog" aria-modal="true" aria-labelledby="mk-t" onClick={e => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <h2 id="mk-t">List your copy</h2>
        <p className="mk-card">{cardLabel}</p>
        {done ? (
          <div className="mk-done">
            {done === 'verified' ? <>
              <p><b>Thanks, we got your listing.</b></p>
              <p>You’re a verified seller, so there’s no email to confirm. We’ll review it shortly and email you when it’s live.</p>
            </> : <>
              <p><b>Almost there: check your email.</b></p>
              <p>We sent you a link to confirm your address. After that we review your listing by hand, usually within a day, and email you when it’s live.</p>
            </>}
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
            <div ref={ts.el} className="mk-ts" />
            {error && <p className="mk-error" role="alert">{error}</p>}
            <button className="shop shop-direct mk-submit" disabled={busy}>{busy ? 'Sending…' : 'Send for review'}</button>
          </form>
        )}
      </div>
    </div>
  )
}

// ---------- the buyer's quote request ----------

function QuoteForm({ listing: l, cardLabel, onClose }: { listing: Listing; cardLabel: string; onClose: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  useEscape(onClose)
  const ts = useTurnstile(setError)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const fd = new FormData(e.currentTarget)
    fd.set('listingId', l.id)
    setBusy(true)
    const err = await send('/api/inquiries', fd)
    setBusy(false)
    if (err) { setError(err); ts.reset() } else setDone(true)
  }

  return (
    <div className="overlay mk-overlay" onClick={e => { e.stopPropagation(); onClose() }}>
      <div className="mk-sheet" role="dialog" aria-modal="true" aria-labelledby="mk-q" onClick={e => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <h2 id="mk-q">Get a quote</h2>
        <div className="mk-qcard">
          <img src={l.photo} alt="" />
          <div>
            <p className="mk-card">{cardLabel}</p>
            <p className="mk-price">{l.price === null ? 'Price on request' : money(l.price, l.currency)}</p>
            <p className="mk-meta">{l.condition === 'graded' ? `${l.grader} ${l.grade}` : 'Raw'} · listed by {l.seller}</p>
          </div>
        </div>
        {done ? (
          <div className="mk-done">
            <p><b>Thanks, we got your request.</b></p>
            <p>We’ll check with the seller and email you, usually within a day or two. A copy of your message is on its way to your inbox.</p>
            <button className="shop" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mk-form">
            <label>Your name<input name="name" required minLength={2} maxLength={60} autoComplete="name" /></label>
            <div className="mk-row">
              <label>Email<input name="email" type="email" required maxLength={120} autoComplete="email" /></label>
              <label>Phone <small>optional</small><input name="phone" type="tel" maxLength={30} autoComplete="tel" /></label>
            </div>
            <label>Your offer <small>optional, in {l.currency}</small><input name="offer" inputMode="decimal" placeholder={l.price === null ? 'Your offer' : String(l.price)} /></label>
            <label>Message<textarea name="message" required minLength={5} maxLength={1500} rows={4} placeholder="Questions about the card, shipping to your country, how you’d like to pay" /></label>
            <p className="mk-note">You talk with OPGrails, not the seller directly. We only use your details to answer this request.</p>
            <div ref={ts.el} className="mk-ts" />
            {error && <p className="mk-error" role="alert">{error}</p>}
            <button className="shop shop-direct mk-submit" disabled={busy}>{busy ? 'Sending…' : 'Send request'}</button>
          </form>
        )}
      </div>
    </div>
  )
}

// ---------- a collector asks for this card ----------

function WantedForm({ cardId, cardLabel, onClose }: { cardId: string; cardLabel: string; onClose: () => void }) {
  const [cond, setCond] = useState<'any' | 'raw' | 'graded'>('any')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<false | 'email' | 'verified'>(false)
  const [note, setNote] = useState('')
  useEscape(onClose)
  const ts = useTurnstile(setError)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const fd = new FormData(e.currentTarget)
    fd.set('cardId', cardId)
    setBusy(true)
    const { error: err, verified } = await sendFull('/api/wanted', fd)
    setBusy(false)
    if (err) { setError(err); ts.reset() } else setDone(verified ? 'verified' : 'email')
  }

  return (
    <div className="overlay mk-overlay" onClick={e => { e.stopPropagation(); onClose() }}>
      <div className="mk-sheet" role="dialog" aria-modal="true" aria-labelledby="mk-w" onClick={e => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <h2 id="mk-w">Request this card</h2>
        <p className="mk-card">{cardLabel}</p>
        {done ? (
          <div className="mk-done">
            {done === 'verified' ? <>
              <p><b>Thanks, we got your request.</b></p>
              <p>You’re a verified member, so there’s no email to confirm. We’ll review it shortly and email you when it’s live. When a seller answers, we’ll get in touch.</p>
            </> : <>
              <p><b>Almost there: check your email.</b></p>
              <p>We sent you a link to confirm your address. After that we review your request by hand, usually within a day, and email you when it’s live. When a seller answers, we’ll get in touch.</p>
            </>}
            <button className="shop" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mk-form">
            <fieldset>
              <legend>Shown on the request</legend>
              <div className="mk-row">
                <label>Condition
                  <select name="condition" value={cond} onChange={e => setCond(e.target.value as typeof cond)}>
                    <option value="any">Any condition</option><option value="raw">Raw (not graded)</option><option value="graded">Graded</option>
                  </select>
                </label>
                {cond === 'graded' && <label>Company<select name="grader">{['Any', 'PSA', 'BGS', 'CGC', 'ARS', 'SGC'].map(g => <option key={g}>{g}</option>)}</select></label>}
                {cond === 'graded' && <label>Lowest grade <small>optional</small><input name="minGrade" maxLength={10} placeholder="9" /></label>}
              </div>
              <div className="mk-row">
                <label>Most you’d pay <small>optional</small><input name="maxPrice" inputMode="decimal" placeholder="Empty = open to offers" /></label>
                <label>Currency<select name="currency"><option>EUR</option><option>USD</option><option>GBP</option></select></label>
              </div>
              <label>Note <small>optional, {note.length}/200</small>
                <textarea name="note" maxLength={200} rows={2} value={note} onChange={e => setNote(e.target.value)} placeholder="Language, centering, anything a seller should know" />
              </label>
              <label>Your name or nickname<input name="name" required minLength={2} maxLength={40} autoComplete="nickname" /></label>
            </fieldset>
            <fieldset className="mk-private">
              <legend>Only for OPGrails, never shown</legend>
              <label>Email<input name="email" type="email" required maxLength={120} autoComplete="email" /></label>
              <label>Phone <small>optional</small><input name="phone" type="tel" maxLength={30} autoComplete="tel" /></label>
              <label>Comments for us <small>optional</small><textarea name="comments" maxLength={1000} rows={2} placeholder="Where you are, events you go to, best way to reach you" /></label>
            </fieldset>
            <label className="mk-consent"><input type="checkbox" name="consent" value="yes" required /> OPGrails may show this request and pass my contact details to a seller once I agree to go ahead. Requests end after 60 days, and contact details are deleted 6 months after that.</label>
            <div ref={ts.el} className="mk-ts" />
            {error && <p className="mk-error" role="alert">{error}</p>}
            <button className="shop shop-direct mk-submit" disabled={busy}>{busy ? 'Sending…' : 'Send for review'}</button>
          </form>
        )}
      </div>
    </div>
  )
}

// ---------- a seller answers a request ----------

function OfferForm({ wanted: w, cardLabel, onClose }: { wanted: Wanted; cardLabel: string; onClose: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  useEscape(onClose)
  const ts = useTurnstile(setError)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const fd = new FormData(e.currentTarget)
    fd.set('wantedId', w.id)
    setBusy(true)
    const err = await send('/api/offers', fd)
    setBusy(false)
    if (err) { setError(err); ts.reset() } else setDone(true)
  }

  return (
    <div className="overlay mk-overlay" onClick={e => { e.stopPropagation(); onClose() }}>
      <div className="mk-sheet" role="dialog" aria-modal="true" aria-labelledby="mk-o" onClick={e => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <h2 id="mk-o">I have this card</h2>
        <p className="mk-card">{cardLabel}</p>
        <p className="mk-meta mk-wsum">{w.buyer} wants: {wantedCond(w)} · {w.maxPrice === null ? 'open to offers' : `up to ${money(w.maxPrice, w.currency)}`}</p>
        {done ? (
          <div className="mk-done">
            <p><b>Thanks, we got your message.</b></p>
            <p>We’ll pass it on to the collector and email you, usually within a day or two. A copy is on its way to your inbox.</p>
            <button className="shop" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mk-form">
            <label>Your name<input name="name" required minLength={2} maxLength={60} autoComplete="name" /></label>
            <div className="mk-row">
              <label>Email<input name="email" type="email" required maxLength={120} autoComplete="email" /></label>
              <label>Phone <small>optional</small><input name="phone" type="tel" maxLength={30} autoComplete="tel" /></label>
            </div>
            <label>Your price <small>optional, in {w.currency}</small><input name="price" inputMode="decimal" placeholder={w.maxPrice === null ? 'Your price' : String(w.maxPrice)} /></label>
            <label>About your copy<textarea name="message" required minLength={5} maxLength={1500} rows={4} placeholder="Condition or grade, language, where you are, events you’re going to" /></label>
            <p className="mk-note">You talk with OPGrails, not the collector directly. We only use your details to answer this request.</p>
            <div ref={ts.el} className="mk-ts" />
            {error && <p className="mk-error" role="alert">{error}</p>}
            <button className="shop shop-direct mk-submit" disabled={busy}>{busy ? 'Sending…' : 'Send'}</button>
          </form>
        )}
      </div>
    </div>
  )
}
