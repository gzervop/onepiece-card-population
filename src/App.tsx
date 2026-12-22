import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { events } from './data/events'
import type { EventKind, Region, Variant } from './data/types'
import mirrored from './data/mirrored.json'
import thumbs from './data/thumbs.json'
import { facts as STATIC_FACTS, type Fact } from './data/facts'
import { marketLinks } from './data/links'
import { buildCards, eventMonths, rarityCount, type CardView, type ObtainLine } from './lib/population'
import { gradedFor } from './lib/psa'
import { SITE_TITLE, cardLabels, cardPath, cardTitle } from './lib/seo'
import { buildHubs, hubsForCard, type Hub } from './lib/hubs'
import { shareImage, SHARE_SIZE, type ShareFormat, type ShareStat } from './lib/share-image'
import { randomTitle, titlesFor } from './lib/collector-titles'
import { BuyTab, MarketBadges, MarketMenu, SellTab, useMarket, useMarketCounts } from './Market'
import { COLLECTION_PATH, WISHLIST_PATH, ListsContext, cardCode, readShared, shareHash, useLists, useListsState, type ListKind } from './lib/collection'

const MIRROR = mirrored as Record<string, string>
/** Small WebP copies for the grid (made at deploy time); cards without one use the full image. */
const THUMBS = thumbs as Record<string, string>
/**
 * The site's root path, worked out from where this script is served (assets/ in a build, src/ in dev),
 * so card links work both at opgrails.com/ and under a sub-folder.
 */
const ROOT = new URL(/* @vite-ignore */ '../', import.meta.url).pathname
/** Local copy for images the official site blocks on other websites, else the official URL. */
const imgSrc = (c: CardView, full = false) => { const u = (!full && THUMBS[c.id]) || MIRROR[c.id] || c.imageUrl; return u && !/^(https?:)?\/\//.test(u) ? ROOT + u.replace(/^\.?\//, '') : u }
const ALL_CARDS = buildCards()
/** Tiles added to the grid at a time. */
const BATCH = 40
/** Each card's own page, e.g. /card/op15-092-monkey-d-luffy-alt-art-tc-aug26/. */
const cardHref = (c: CardView) => ROOT + cardPath(c)
const LABELS = cardLabels(ALL_CARDS)
/** Landing pages by set, character and artist (written at build time), linked from each card. */
const HUBS = buildHubs(ALL_CARDS)
const hubLabel = (h: Hub) => h.kind === 'artist' ? `More by ${h.key}` : h.kind === 'set' ? (h.key === 'P' ? 'All P promo cards' : `All ${h.key} prize cards`) : `All ${h.key} prize cards`
const BY_PATH = new Map(ALL_CARDS.map(c => [cardPath(c), c]))
const BY_ID = new Map(ALL_CARDS.map(c => [c.id, c]))
const BY_CODE = new Map(ALL_CARDS.map(c => [cardCode(c.id), c.id]))
const COLLECTION_HREF = ROOT + COLLECTION_PATH
const WISHLIST_HREF = ROOT + WISHLIST_PATH
const INSTAGRAM = 'https://www.instagram.com/op_grails/'
/** Instagram, Facebook, TikTok, Snapchat and similar apps open links in their own browser, which can't save files. */
const IN_APP_BROWSER = typeof navigator !== 'undefined' && /Instagram|FBAN|FBAV|FB_IAB|FBIOS|TikTok|musical_ly|Bytedance|Snapchat|Line\/|Twitter|Pinterest/i.test(navigator.userAgent)
/** A phone or tablet: saving goes through the share sheet so the picture lands in Photos. */
const CAN_DOWNLOAD = typeof HTMLAnchorElement !== 'undefined' && 'download' in HTMLAnchorElement.prototype
/** Browsers that can put a picture on the clipboard. */
const CAN_COPY_IMAGE = typeof ClipboardItem !== 'undefined' && typeof navigator !== 'undefined' && !!navigator.clipboard?.write
const TOUCH = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches
const LIST_HREF: Record<ListKind, string> = { collection: COLLECTION_HREF, wishlist: WISHLIST_HREF }
/** Which list page this address is, if any. */
const listPageFromUrl = (): ListKind | null => {
  const p = location.pathname.replace(/\/?$/, '/')
  return p === COLLECTION_HREF ? 'collection' : p === WISHLIST_HREF ? 'wishlist' : null
}
const cardFromUrl = () => { const p = location.pathname; return p.startsWith(ROOT) ? BY_PATH.get(p.slice(ROOT.length).replace(/\/?$/, '/')) ?? null : null }
/** Today's date (local), for leaving out upcoming events. */
const TODAY = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })()
const HELD_CARDS = buildCards(TODAY)
const KINDS: EventKind[] = ['Treasure Cup', 'Regionals', 'Extra Grand Battle', 'Finals', 'Store Championship', 'Flame-Flame Fruit', 'Special event', 'Side event', 'Random pack', 'Store event']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const VARIANT_ORDER: Variant[] = ['Top 8 alt art', 'Top 16 alt art', 'Top 32 alt art', 'Top 64 alt art', 'Serial number', 'Finalist', 'Champion', 'Promo', 'Winner promo', 'Trophy', 'Uncut sheet', 'Jumbo card', 'Manga rare', 'SP', 'Gold SP', 'Silver SP', 'SSP', 'Crew parallel', 'Other alt art']
const VARIANTS: Variant[] = [...new Set(ALL_CARDS.map(c => c.variant))].sort((a, b) => VARIANT_ORDER.indexOf(a) - VARIANT_ORDER.indexOf(b))
const VARIANT_GROUPS: { label: string; match: (v: Variant) => boolean }[] = [
  { label: 'Alt arts', match: v => v.endsWith('alt art') && v !== 'Other alt art' },
  { label: 'Prize sets', match: v => ['Finalist', 'Champion', 'Promo', 'Winner promo'].includes(v) },
  { label: 'Other', match: v => (!v.endsWith('alt art') || v === 'Other alt art') && !['Finalist', 'Champion', 'Promo', 'Winner promo'].includes(v) },
]
const KIND_GROUPS: { label: string; kinds: EventKind[] }[] = [
  { label: 'Championship', kinds: ['Regionals', 'Finals', 'Store Championship', 'Random pack'] },
  { label: 'Tournaments', kinds: ['Treasure Cup', 'Extra Grand Battle', 'Flame-Flame Fruit', 'Special event'] },
  { label: 'Other', kinds: ['Side event', 'Store event'] },
]
const SHORT_KIND: Partial<Record<EventKind, string>> = {
  'Store Championship': 'Store CS', 'Random pack': 'Packs', 'Treasure Cup': 'Treasure', 'Extra Grand Battle': 'EGB',
  'Flame-Flame Fruit': 'Flame Fruit', 'Special event': 'Special', 'Side event': 'Side', 'Store event': 'Store',
}
const SHORT_VARIANT: Partial<Record<Variant, string>> = {
  'Top 8 alt art': 'Top 8', 'Top 16 alt art': 'Top 16', 'Top 32 alt art': 'Top 32', 'Top 64 alt art': 'Top 64', 'Other alt art': 'Other alt',
  'Winner promo': 'Winner', 'Serial number': 'Serial', 'Uncut sheet': 'Uncut', 'Jumbo card': 'Jumbo', 'Manga rare': 'Manga', 'Gold SP': 'Gold', 'Silver SP': 'Silver', 'Crew parallel': 'Crew',
}
const REGIONS: Region[] = ['North America', 'Europe', 'Oceania', 'Latin America', 'Japan']
const TIERS = [...new Set(events.flatMap(e => e.prizeTiers.map(t => t.label)))]

type Sort = 'rarest' | 'common' | 'newest' | 'oldest' | 'number' | 'name'
interface Filters {
  q: string; kind: EventKind | ''; year: string; month: string; variants: Variant[]; eventId: string; region: string
  tier: string; maxPop: string; sort: Sort; character: string; upcoming: boolean; perRow: number; perRowPhone: number
  /** Show cards that share one artwork (Champion, Finalist, Top 8 and so on) as one tile. A view setting, not a filter. */
  groupArt: boolean
}
const EMPTY: Filters = { q: '', kind: '', year: '', month: '', variants: [], eventId: '', region: '', tier: '', maxPop: '', sort: 'rarest', character: '', upcoming: true, perRow: 5, perRowPhone: 2, groupArt: true }
/** View settings that "Clear filters" keeps and that don't count as an active filter. */
const VIEW = (f: Filters) => ({ sort: f.sort, perRow: f.perRow, perRowPhone: f.perRowPhone, groupArt: f.groupArt })
const KEY = 'op-collector-filters-v2'

/** Does this way of getting a card match the event type / year / month filters? */
function lineMatches(o: ObtainLine, f: Filters) {
  if (f.kind && o.event.kind !== f.kind) return false
  if (!f.year) return true
  const prefix = f.month ? `${f.year}-${f.month}` : f.year
  return eventMonths(o.event).some(m => m.startsWith(prefix))
}

/** Copies given out within the selected type / year / month; null if none can be counted. */
function selectionPopulation(c: CardView, f: Filters): { n: number | null; est: boolean } {
  const prefix = f.year ? (f.month ? `${f.year}-${f.month}` : f.year) : ''
  let total: number | null = null
  let est = false
  for (const o of c.obtain) {
    if (!lineMatches(o, f) || o.perEvent === null || o.locations.length === 0) continue
    const n = o.locations.filter(l => l.date.startsWith(prefix)).length
    total = (total ?? 0) + o.perEvent * n
    if (o.tier.random && n) est = true
  }
  return { n: total === null ? null : Math.round(total), est }
}
const narrowed = (f: Filters) => !!(f.kind || f.year)

/**
 * Group by artwork is kept under its own key: it started out off, so the copy saved with the
 * filters may be an old default rather than a choice. Only turning it off by hand is remembered.
 */
const GROUP_KEY = 'op-collector-group-art'
function loadFilters(): Filters {
  try {
    const saved = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
    return { ...saved, groupArt: localStorage.getItem(GROUP_KEY) !== 'off' }
  } catch { return EMPTY }
}

/** The first date a card was given out: the earliest event date among the ways to get it. */
const FIRST_GIVEN = new Map<string, string>()
function firstGiven(c: CardView): string {
  let d = FIRST_GIVEN.get(c.id)
  if (d === undefined) {
    const dates = c.obtain.flatMap(o => [...o.event.locations.map(l => l.date), ...(o.event.storeEventPeriod ? [o.event.storeEventPeriod.from] : [])]).filter(Boolean).sort()
    d = dates[0] ?? ''
    FIRST_GIVEN.set(c.id, d)
  }
  return d
}
/** Where a card comes from: its events, other sources and, for booster cards, the set. */
const sourcesOf = (c: CardView) => [...new Set([...c.obtain.map(o => o.event.name), ...(c.otherSources ?? []).map(o => o.label), ...(c.boosterEstimate ? [`${c.boosterEstimate.set} booster packs`] : [])])]
const fmt = (n: number | null) => (n === null ? 'Unknown' : n.toLocaleString())

function toggle<T>(list: T[], v: T) { return list.includes(v) ? list.filter(x => x !== v) : [...list, v] }

function applyFilters(cards: CardView[], f: Filters) {
  const q = f.q.trim().toLowerCase()
  const max = f.maxPop === '' ? null : Number(f.maxPop)
  const out = cards.filter(c => {
    if (f.character && characterOf(c) !== f.character) return false
    if (q && !`${c.name} ${c.cardNumber} ${c.description ?? ''} ${c.artist ?? ''}`.toLowerCase().includes(q)) return false
    if (f.variants.length && !f.variants.includes(c.variant)) return false
    if ((f.kind || f.year) && !c.obtain.some(o => lineMatches(o, f))) return false
    if (f.eventId && !c.obtain.some(o => o.event.id === f.eventId)) return false
    if (f.region && !c.obtain.some(o => o.regions.includes(f.region as Region))) return false
    if (f.tier && !c.obtain.some(o => o.tier.label === f.tier)) return false
    if (max !== null && (c.population === null || c.population > max)) return false
    return true
  })
  const dated = (c: CardView, dir: 1 | -1) => { const d = firstGiven(c); return d ? d : dir === 1 ? '9999' : '0000' }
  // Rarest / most common: by rarityCount (estimates included); cards with no count go last either way.
  const pop = (c: CardView, dir: 1 | -1) => { const r = rarityCount(c); return r === Infinity ? Infinity : r * dir }
  out.sort((a, b) =>
    f.sort === 'rarest' ? pop(a, 1) - pop(b, 1)
    : f.sort === 'common' ? pop(a, -1) - pop(b, -1)
    : f.sort === 'newest' ? dated(b, -1).localeCompare(dated(a, -1)) || pop(a, 1) - pop(b, 1)
    : f.sort === 'oldest' ? dated(a, 1).localeCompare(dated(b, 1)) || pop(a, 1) - pop(b, 1)
    : f.sort === 'name' ? a.name.localeCompare(b.name)
    : a.cardNumber.localeCompare(b.cardNumber))
  return out
}

/** Collapses a sorted list into one entry per artwork, placed where its first card sits in the current sort. */
function groupByArt(cards: CardView[]): CardView[][] {
  const groups = new Map<string, CardView[]>()
  for (const c of cards) { const k = artKey(c); const g = groups.get(k); if (g) g.push(c); else groups.set(k, [c]) }
  // Within a tile the rarest version comes first (and gives the picture); unknown counts go last.
  return [...groups.values()].map(g => g.sort((a, b) => rarityCount(a) - rarityCount(b)))
}

function CardImage({ card, withLink = false, full = false }: { card: CardView; withLink?: boolean; full?: boolean }) {
  const [failed, setFailed] = useState(false)
  const [thumbFailed, setThumbFailed] = useState(false)
  const src = imgSrc(card, full || thumbFailed)
  if (failed || !imgSrc(card)) {
    return (
      <div className="ph" aria-label={`${card.name} image unavailable`}>
        <span className="ph-num">{card.cardNumber}</span>
        <span>{card.variant}</span>
        <span className="ph-note">{imgSrc(card) ? "This image can't be shown here" : 'No official image yet'}</span>
        {withLink && card.imageUrl.startsWith("http") && <a className="ph-link" href={card.imageUrl} target="_blank" rel="noreferrer">{card.imageCredit ? 'View image' : 'View on official site'}</a>}
      </div>
    )
  }
  return <img src={src} alt={`${card.name} ${card.cardNumber}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => src !== imgSrc(card, true) ? setThumbFailed(true) : setFailed(true)} />
}

function RelatedStrip({ title, cards, onPick }: { title: string; cards: CardView[]; onPick: (c: CardView) => void }) {
  if (!cards.length) return null
  return (
    <section className="d-sec">
      <h3>{title} <span className="d-count">{cards.length}</span></h3>
      <ul className="strip">
        {cards.map(c => (
          <li key={c.id}>
            <button onClick={() => onPick(c)} title={`${c.cardNumber} ${c.name} · ${c.description ?? c.variant}`}>
              <span className="strip-img"><CardImage card={c} /></span>
              <span className="strip-num">{c.cardNumber}</span>
              <span className={`vchip v-${slug(c.variant)}`}>{c.variant}</span>
              <span className="strip-n">{fmt(c.population)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
const SET_VARIANTS = new Set(['Finalist', 'Champion', 'Winner promo'])
/**
 * Cards with the same card number and the same credited illustrator share one artwork; only the
 * stamp or finish differs (Champion vs Finalist, online vs offline, 1st/2nd/3rd place trophy...).
 * Uncredited cards are grouped only with other uncredited cards of that number; serial cards and SPs stay apart.
 */
const artKey = (c: CardView) => `${c.cardNumber}|${c.artist ?? (c.variant === 'Serial number' ? '?serial' : c.variant === 'SP' ? `?${c.id}` : '?')}`
function relatedOf(card: CardView) {
  const others = ALL_CARDS.filter(c => c.id !== card.id && c.cardNumber === card.cardNumber)
  const sameArt = others.filter(c => artKey(c) === artKey(card))
  const variants = others.filter(c => artKey(c) !== artKey(card))
  const sameSet = (SET_VARIANTS.has(card.variant) || /set/i.test(card.description ?? '')) && card.description
    ? ALL_CARDS.filter(c => c.id !== card.id && c.description === card.description && c.cardNumber !== card.cardNumber)
    : []
  return { sameArt, variants, sameSet }
}

function ObtainRow({ o }: { o: ObtainLine }) {
  const estimated = o.copies === null && o.est
  const value = o.copies !== null ? o.copies.toLocaleString() : o.est ? `≈${o.est.mid.toLocaleString()}` : '?'
  const r = o.tier.random
  const fmt = (n: number) => n.toLocaleString()
  const calc = r && o.est
    ? `${fmt(o.tier.playersPerEvent ?? 0)} players × ${r.packs} ${r.packs === 1 ? 'pack' : 'packs'} × ${r.perPack} ${r.perPack === 1 ? 'card' : 'cards'} ÷ ${r.types} cards (equal odds) × ${o.eventCount} events${r.playersLow !== r.playersHigh ? ` (range ${fmt(o.est.low)}–${fmt(o.est.high)}, by attendance)` : ''}`
    : o.copies === null
    ? o.est ? `${o.tier.playersPerEvent} × ${o.copiesPerPlayer} × ~${o.estEvents} events (range ${o.est.low.toLocaleString()}–${o.est.high.toLocaleString()})` : 'Not countable from the official site'
    : `${o.tier.playersPerEvent} ${o.tier.playersPerEvent === 1 ? 'player' : 'players'} × ${o.copiesPerPlayer} × ${o.eventCount} ${o.eventCount === 1 ? 'event' : 'events'}${o.manualCount ? ` (incl. ${o.manualCount} added by hand)` : ''}`
  return (
    <li className={estimated ? 'is-est' : o.copies === null ? 'is-unknown' : ''}>
      <div className="row-main">
        <div className="row-what">
          <a href={o.event.url} target="_blank" rel="noreferrer">{o.event.name}</a>
          <div className="row-tags">
            <span className="tag tag-tier">{o.tier.label}</span>
            <span className="tag">{o.event.kind}</span>
            {estimated && <span className="tag tag-est">Estimate</span>}
            {o.regions.map(r => <span key={r} className="tag tag-region">{r}</span>)}
          </div>
        </div>
        <div className="row-n">{value}<small>copies</small></div>
      </div>
      <div className="row-calc">{calc}</div>
      {o.event.notes && o.event.notes.length > 0 && (
        <details className="row-notes"><summary>Notes</summary>{o.event.notes.map(n => <p key={n}>{n}</p>)}</details>
      )}
    </li>
  )
}

/** A marketplace search phrase specific enough to find this version of the card. */
function searchQuery(c: CardView): string {
  const d = `${c.description ?? ''} ${c.obtain.map(o => o.event.name).join(' ')}`.toLowerCase()
  const tag = c.variant === 'Gold SP' ? 'gold SP' : c.variant === 'Silver SP' ? 'silver SP' : c.variant === 'SSP' ? 'SSP' : c.variant === 'SP' ? (c.description?.startsWith('WANTED') ? 'wanted SP' : 'SP') : c.variant === 'Crew parallel' ? 'super parallel'
    : c.variant === 'Manga rare' ? (c.id.endsWith('-red') ? 'red manga' : c.id.endsWith('_prb01') ? 'manga PRB01' : 'manga')
    : c.variant === 'Serial number' ? 'serial'
    : c.variant === 'Trophy' ? 'trophy'
    : c.variant === 'Uncut sheet' ? 'uncut sheet'
    : c.variant === 'Jumbo card' ? 'jumbo'
    : c.variant === 'Finalist' ? 'finalist'
    : c.variant === 'Champion' || c.variant === 'Winner promo' ? 'winner'
    : /treasure cup/.test(d) ? 'treasure cup'
    : /regional/.test(d) ? 'regional'
    : /championship|finals/.test(d) ? 'championship'
    : 'promo'
  // Card numbers like "OP07-109" are the most specific; made-up ids (trophies, sheets) fall back to the name.
  const num = /^(OP|ST|EB|PRB|P)\d*-\d+$/.test(c.cardNumber) ? c.cardNumber : ''
  return [num, c.name, c.name.toLowerCase().includes(tag) ? '' : tag].filter(Boolean).join(' ')
}
type DetailTab = 'info' | 'buy' | 'sell'

/** Marketplace links: the exact product page when we have a confident match, otherwise a search. */
const SHOPS: { name: string; url: (q: string, id: string) => { href: string; direct: boolean } }[] = [
  { name: 'eBay', url: q => ({ href: `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent('one piece ' + q)}`, direct: false }) },
  { name: 'TCGplayer', url: (q, id) => marketLinks[id]?.tcgplayer
    ? { href: `https://www.tcgplayer.com/product/${marketLinks[id].tcgplayer}?Language=English`, direct: true }
    : { href: `https://www.tcgplayer.com/search/one-piece-card-game/product?q=${encodeURIComponent(q)}`, direct: false } },
  { name: 'Cardmarket', url: (q, id) => marketLinks[id]?.cardmarket
    ? { href: `https://www.cardmarket.com/en/OnePiece/Products/Singles/${marketLinks[id].cardmarket}`, direct: true }
    : { href: `https://www.cardmarket.com/en/OnePiece/Products/Search?searchString=${encodeURIComponent(q)}`, direct: false } },
  { name: 'CardTrader', url: q => ({ href: `https://www.cardtrader.com/en/search?q=${encodeURIComponent(q)}`, direct: false }) },
]

let touchY = 0
function Detail({ card, onClose, onPick }: { card: CardView; onClose: () => void; onPick: (c: CardView) => void }) {
  const { sameArt, variants, sameSet } = relatedOf(card)
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [onClose])
  const market = useMarket(card.id)
  const [tabFor, setTabFor] = useState<{ card: string; tab: DetailTab }>(() => ({ card: card.id, tab: location.hash === '#for-sale' || location.hash === '#buy' ? 'buy' : location.hash === '#sell' || location.hash === '#wanted' ? 'sell' : 'info' }))
  const tab = market.visible && tabFor.card === card.id ? tabFor.tab : 'info'
  const nSale = market.listings?.length ?? 0
  const nWanted = market.wanted.length
  const label = LABELS.get(card.id) ?? card.name
  const tabBtn = (t: DetailTab, text: string, n = 0) => (
    <button role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} data-umami-event={t === 'info' ? undefined : `${text} tab`} onClick={() => setTabFor({ card: card.id, tab: t })}>
      {text}{n > 0 && <span className="d-tab-n">{n}</span>}
    </button>
  )
  const shops = (
            <section className="d-sec shops">
              <h3>Find it on</h3>
              <div className="shop-row">
                {SHOPS.map(sh => { const l = sh.url(searchQuery(card), card.id); return <a key={sh.name} className={`shop${l.direct ? ' shop-direct' : ''}`} href={l.href} data-umami-event="Find it on" data-umami-event-store={sh.name} data-umami-event-card={LABELS.get(card.id) ?? card.id} target="_blank" rel="noreferrer noopener" title={l.direct ? 'Opens this exact card' : 'Opens a search'}>{sh.name}{l.direct ? ' · card page' : ''} ↗</a> })}
              </div>
              <p className="shop-q">{SHOPS.some(sh => sh.url('', card.id).direct) ? 'Buttons marked “card page” open this exact card; the others search' : 'Searches'} for “{searchQuery(card)}”. Listings vary; check the stamp and language before buying.</p>
            </section>
  )
  const counted = card.obtain.filter(o => o.copies !== null)
  const sorted = [...card.obtain].sort((x, y) => (y.copies ?? y.est?.mid ?? -1) - (x.copies ?? x.est?.mid ?? -1))
  const ways = card.obtain.length + (card.otherSources?.length ?? 0) + (card.boosterEstimate ? 1 : 0)
  const popLabel = card.populationOverride
    ? (card.populationOverride.note.startsWith('Serial print run') ? 'Serial print run' : 'Set by hand')
    : card.partial && card.population !== null ? 'Counted, at least' : 'Counted copies'
  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="dt" onClick={e => e.stopPropagation()}>
        <header className="d-head" onTouchStart={e => { touchY = e.touches[0].clientY }} onTouchEnd={e => { if (e.changedTouches[0].clientY - touchY > 80) onClose() }}>
          <div className="d-title">
            <p className="d-meta">
              <span className="d-num">{card.cardNumber}</span>
              <span className={`vchip v-${slug(card.variant)}`}>{card.variant}</span>
              {card.colors?.map(c => <span key={c} className={`dot c-${slug(c)}`} title={c} />)}
              {firstGiven(card) && <span className="d-date">First given {new Date(firstGiven(card) + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</span>}
            </p>
            <h2 id="dt">{card.name}</h2>
          </div>
          <button className="close" onClick={onClose} aria-label="Close">×</button>
        </header>
        <div className="d-grid">
          <aside className="d-side">
            <div className="sheet-img"><CardImage card={card} withLink full />{card.imageNote && <span className="img-badge">Edited preview</span>}</div>
            <DetailOwn id={card.id} />
            {card.imageNote && <p className="img-note">{card.imageNote}</p>}
            {card.imageCredit && <p className="img-note">{card.imageCredit}</p>}
            {card.imageUrl.startsWith('http') && <a className="src" href={card.imageUrl} target="_blank" rel="noreferrer">{card.imageCredit ? 'Open image' : 'Open official image'} ↗</a>}
            <div className="side-variants"><RelatedStrip title="Same artwork, other versions" cards={sameArt} onPick={onPick} /><RelatedStrip title={sameArt.length ? 'Other artworks of this card' : 'Other versions of this card'} cards={variants} onPick={onPick} /></div>
          </aside>
          <div className="d-main">
            {market.visible && (
              <div className="d-tabs" role="tablist">
                {tabBtn('info', 'Card info')}{tabBtn('buy', 'Buy', nSale)}{tabBtn('sell', 'Sell', nWanted)}
              </div>
            )}
            {tab === 'buy' ? <BuyTab cardId={card.id} cardLabel={label} listings={market.listings} open={market.open}>{shops}</BuyTab>
              : tab === 'sell' ? <SellTab cardId={card.id} cardLabel={label} wanted={market.wanted} open={market.open} /> : <>
            {card.description && <p className="d-desc">{card.description}</p>}
            {card.artist && <p className="d-artist">Illustrated by <b>{card.artist}</b></p>}
            {(() => { const hs = hubsForCard(card, HUBS); return hs.length > 0 && <p className="d-hubs">{hs.map(h => <a key={h.path} href={ROOT + h.path}>{hubLabel(h)}</a>)}</p> })()}
            <div className="stats">
              {!card.boosterEstimate && <div className="stat stat-main">
                <span className="stat-n">{fmt(card.population)}{card.partial && card.population !== null ? '+' : ''}</span>
                <span className="stat-l">{popLabel}</span>
                {card.printRun && <span className="stat-s">of {card.printRun.toLocaleString()} printed (serial /{card.printRun.toLocaleString()})</span>}
                {card.populationNote && <span className="stat-s">{card.populationNote}</span>}
              </div>}
              {card.estimate && (
                <div className="stat stat-est">
                  <span className="stat-n">≈{card.estimate.mid.toLocaleString()}</span>
                  <span className="stat-l">{card.boosterEstimate ? 'Estimated copies' : 'With estimates'}</span>
                  <span className="stat-s">Range {card.estimate.low.toLocaleString()}–{card.estimate.high.toLocaleString()}</span>
                </div>
              )}
              {gradedFor(card.id).map(g => (
                <div key={g.grader} className="stat stat-psa" title={`${g.grader} population report, checked ${g.checked}${g.manual ? ', entered by hand' : ''}${g.note ? `. ${g.note}` : ''}`}>
                  <span className="stat-n">{g.total.toLocaleString()}</span>
                  <span className="stat-l">{g.grader} graded</span>
                  <span className="stat-s">{g.grader} 10: {(g.grades['10'] ?? 0).toLocaleString()}{g.grades['9'] !== undefined && <> · {g.grader} 9: {g.grades['9'].toLocaleString()}</>}</span>
                  <span className="stat-s">Checked {new Date(g.checked + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}{g.manual ? ' (by hand)' : ''}</span>
                </div>
              ))}
              <div className="stat">
                <span className="stat-n">{ways}</span>
                <span className="stat-l">{ways === 1 ? 'Way to get it' : 'Ways to get it'}</span>
                <span className="stat-s">{counted.length} counted</span>
              </div>
            </div>
            {card.populationOverride && <p className="manual">{card.populationOverride.note}. Calculated from the event pages: {fmt(card.calculated)}{card.partial || card.obtain.some(o => o.copies === null) ? ' (at least)' : ''}.</p>}
            {card.boosterEstimate
              ? <p className="est">Pulled at random from {card.boosterEstimate.set} booster packs. Bandai doesn’t publish print runs{card.boosterEstimate.graded === undefined ? `, and ${card.boosterEstimate.basis}.` : <>, so this is estimated from the PSA population: {card.boosterEstimate.setTop !== undefined ? <>the SP cards in a set are assumed to be equally hard to pull, so they share one number, worked out from the set’s two most graded SPs (on average {card.boosterEstimate.setTop.toLocaleString()} English copies graded; this card has {card.boosterEstimate.graded.toLocaleString()})</> : <>{card.boosterEstimate.graded.toLocaleString()} English copies graded</>}{card.boosterEstimate.growth ? <>, projected ×{card.boosterEstimate.growth.factor} to where the count should end up (the set came out {card.boosterEstimate.growth.months} {card.boosterEstimate.growth.months === 1 ? 'month' : 'months'} before, and older sets’ PSA counts kept climbing for about two years as more boxes were opened and graded)</> : ''}, divided by the share of copies that usually get graded{card.boosterEstimate.setTop !== undefined ? ' (about half, for SPs this popular)' : card.boosterEstimate.basis ? `, ${card.boosterEstimate.basis}` : card.boosterEstimate.ownOdds ? '. This card looks rarer or more common than the other manga rares in its set, so it is estimated on its own' : ', averaged across the manga rares in the set'}.</>} It is rough, not an official count.</p>
              : card.estimate && <p className="est">Estimates cover events whose number isn’t published, like Store Championships, side events and random packs. They are rough, not official counts.</p>}
            {!market.visible && shops}
            <section className="d-sec">
              <h3>How to get it</h3>
              <ul className="obtain">
                {sorted.map((o, i) => <ObtainRow key={i} o={o} />)}
                {card.boosterEstimate && (
                  <li className="is-est">
                    <div className="row-main">
                      <div className="row-what">
                        <b>{card.description}</b>
                        <div className="row-tags"><span className="tag">Random booster pull</span><span className="tag">Estimate</span></div>
                      </div>
                      <div className="row-n">≈{card.boosterEstimate.mid.toLocaleString()}<small>copies</small></div>
                    </div>
                    <div className="row-calc">Range {card.boosterEstimate.low.toLocaleString()}–{card.boosterEstimate.high.toLocaleString()}{card.boosterEstimate.graded !== undefined ? `, from ${(card.boosterEstimate.setTop ?? card.boosterEstimate.graded).toLocaleString()} PSA graded copies${card.boosterEstimate.setTop !== undefined ? ' (average of the set’s two most graded SPs)' : ''}${card.boosterEstimate.growth ? ` projected ×${card.boosterEstimate.growth.factor}` : ''}` : ''}</div>
                  </li>
                )}
                {card.otherSources?.map((o, i) => (
                  <li key={`o${i}`} className="is-unknown">
                    <div className="row-main">
                      <div className="row-what">
                        {o.url ? <a href={o.url} target="_blank" rel="noreferrer">{o.label}</a> : <b>{o.label}</b>}
                        <div className="row-tags"><span className="tag">Not countable</span></div>
                      </div>
                      <div className="row-n">?<small>copies</small></div>
                    </div>
                    {o.note && <div className="row-calc">{o.note}</div>}
                  </li>
                ))}
              </ul>
            </section>
            <RelatedStrip title="Given together in the same set" cards={sameSet} onPick={onPick} />
            </>}
          </div>
        </div>
      </div>
    </div>
  )
}

// Facts: the hand-checked list, plus the rarest counted card for each event type, worked out from the data.
const KIND_PLURAL: Partial<Record<EventKind, string>> = { Regionals: 'Regionals', Finals: 'Championship Finals', 'Random pack': 'random Championship packs', 'Side event': 'side events', 'Special event': 'special events', 'Store Championship': 'Store Championships', 'Treasure Cup': 'Treasure Cups', 'Extra Grand Battle': 'Extra Grand Battles', 'Flame-Flame Fruit': 'Flame-Flame Fruit events' }
const RARE_FACTS: Fact[] = KINDS.flatMap(k => {
  // Uncut sheets aren't single cards, so they get their own fact below.
  const pool = ALL_CARDS.filter(c => c.variant !== 'Uncut sheet' && c.population !== null && c.population > 0 && !c.partial && c.obtain.some(o => o.event.kind === k))
  if (!pool.length) return []
  const min = Math.min(...pool.map(c => c.population!))
  const low = pool.filter(c => c.population === min)
  const c = low[0]
  const what = `${c.name} (${c.cardNumber}, ${c.variant})`
  const tail = low.length > 1 ? `, tied with ${low.length - 1} other ${low.length === 2 ? 'card' : 'cards'}` : ''
  return [{ text: `Rarest counted card from ${KIND_PLURAL[k] ?? k}: ${what}, with ${min.toLocaleString()} ${min === 1 ? 'copy' : 'copies'}${tail}.`, cardId: c.id }]
})
// Uncut sheet fact: how many sheets there are, and the rarest fully counted Treasure Cup sheet (Top 2 at each event).
const UNCUT_FACTS: Fact[] = (() => {
  const sheets = ALL_CARDS.filter(c => c.variant === 'Uncut sheet')
  const tc = sheets.filter(c => c.population !== null && !c.partial && c.obtain.length === 1 && c.obtain[0].event.kind === 'Treasure Cup' && c.obtain[0].tier.playersPerEvent === 2)
  if (!tc.length) return []
  const min = Math.min(...tc.map(c => c.population!))
  const low = tc.filter(c => c.population === min)
  const c = low[0], o = c.obtain[0]
  const tied = low.length > 1 ? ` The ${low.slice(1).map(x => x.cardNumber).join(' and ')} ${low.length === 2 ? 'sheet is' : 'sheets are'} tied with it.` : ''
  return [{ text: `${sheets.length} different uncut sheets have been given out as prizes. At Treasure Cups only the two finalists at each event get one, so the ${c.cardNumber} sheet from the ${o.event.name} adds up to just ${min} copies over ${o.eventCount} events.${tied}`, cardId: c.id }]
})()
/** Alternate names (Wano disguises, titles) grouped under the character's main name. */
const ALIASES: Record<string, string> = {
  'O-Nami': 'Nami', 'San-Gorou': 'Sanji', 'Zoro-Juurou': 'Roronoa Zoro', 'General Franky': 'Franky',
}
const characterOf = (c: CardView): string | null =>
  c.variant === 'Uncut sheet' || c.category === 'Event' || c.category === 'Stage' || c.cardNumber === 'FFC' || c.name.startsWith('DON!!')
    ? null : ALIASES[c.name] ?? c.name
// Top X facts: how many Top 8/16/64 alt-art cards there are, and which character is on the most of them.
const TOP_FACTS: Fact[] = (['Top 8 alt art', 'Top 16 alt art', 'Top 64 alt art'] as Variant[]).flatMap(v => {
  const list = ALL_CARDS.filter(c => c.variant === v)
  const by = new Map<string, CardView[]>()
  for (const c of list) { const ch = characterOf(c); if (ch) by.set(ch, [...(by.get(ch) ?? []), c]) }
  if (!by.size) return []
  const most = Math.max(...[...by.values()].map(l => l.length))
  const lead = [...by.entries()].filter(([, l]) => l.length === most)
  if (most < 2 || lead.length > 2) return []
  const label = v.replace(' alt art', '')
  const who = lead.length === 1
    ? `${most} of them feature ${lead[0][0]}, more than any other character`
    : `${most} feature ${lead[0][0]} and ${most} feature ${lead[1][0]}, the most of any character`
  const pick = [...lead[0][1]].sort((a, b) => (a.population ?? Infinity) - (b.population ?? Infinity))[0]
  return [{ text: `There are ${list.length} ${label} alt-art cards. ${who}.`, cardId: pick.id }]
})
// Artist facts, worked out from the illustrator credits.
const ARTIST_FACTS: Fact[] = (() => {
  const by = new Map<string, CardView[]>()
  for (const c of ALL_CARDS) if (c.artist) by.set(c.artist, [...(by.get(c.artist) ?? []), c])
  if (!by.size) return []
  const rarestOf = (list: CardView[]) => [...list].sort((a, b) => (a.population ?? Infinity) - (b.population ?? Infinity))[0]
  const ranked = [...by.entries()].sort((a, b) => b[1].length - a[1].length)
  const [topName, topCards] = ranked[0]
  const out: Fact[] = [{ text: `${by.size} different artists are credited on the prize cards here. ${topName} drew the most: ${topCards.length} of them.`, cardId: rarestOf(topCards).id }]
  // Totals use only fully counted cards, so estimates and unknowns don't skew them.
  const totals = [...by.entries()].map(([name, list]) => {
    const counted = list.filter(c => c.population !== null && !c.partial)
    return { name, n: counted.length, total: counted.reduce((s, c) => s + c.population!, 0), list }
  }).filter(t => t.n >= 2)
  if (totals.length) {
    const rare = totals.reduce((a, b) => (b.total < a.total ? b : a))
    out.push({ text: `Hardest artist to collect: the ${rare.n} counted prize cards by ${rare.name} add up to just ${rare.total.toLocaleString()} ${rare.total === 1 ? 'copy' : 'copies'} in total.`, cardId: rarestOf(rare.list).id })
    const common = totals.reduce((a, b) => (b.total > a.total ? b : a))
    out.push({ text: `Most handed-out artist: ${common.name}'s ${common.n} counted prize cards add up to ${common.total.toLocaleString()} copies, more than any other artist.`, cardId: rarestOf(common.list).id })
  }
  return out
})()
const FACTS = [...STATIC_FACTS, ...RARE_FACTS, ...UNCUT_FACTS, ...TOP_FACTS, ...ARTIST_FACTS]

function FactsPanel({ onPick }: { onPick: (c: CardView) => void }) {
  const [i, setI] = useState(() => Math.floor(Math.random() * FACTS.length))
  const [paused, setPaused] = useState(false)
  const next = () => setI(cur => { if (FACTS.length < 2) return cur; let n = cur; while (n === cur) n = Math.floor(Math.random() * FACTS.length); return n })
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(next, 15000)
    return () => clearInterval(t)
  }, [paused])
  const fact = FACTS[i]
  const card = fact.cardId ? BY_ID.get(fact.cardId) : undefined
  return (
    <aside className="facts" aria-label="Did you know?" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <h2>Did you know?</h2>
      <div className="fact" aria-live="polite" key={i}>
        {card && <button className="fact-card" onClick={() => onPick(card)} title={`Open ${card.name}`}><CardImage card={card} /></button>}
        <p>{fact.text}</p>
        <div className="fact-foot">
          {card && <button className="link" onClick={() => onPick(card)}>See the card</button>}
          {fact.source ? <a href={fact.source.url} target="_blank" rel="noreferrer">Source: {fact.source.label}</a> : <span>From this site’s counts</span>}
        </div>
      </div>
      <button className="fact-next" onClick={next}>Another fact</button>
    </aside>
  )
}


/** Every character with prize cards, each with its card count and rarest counted card. */
function CharacterIndex({ cards, onClose, onPick }: { cards: CardView[]; onClose: () => void; onPick: (name: string) => void }) {
  const [q, setQ] = useState('')
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [onClose])
  const rows = useMemo(() => {
    const by = new Map<string, CardView[]>()
    for (const c of cards) { const ch = characterOf(c); if (ch) by.set(ch, [...(by.get(ch) ?? []), c]) }
    return [...by.entries()].map(([name, list]) => {
      const counted = list.filter(c => c.population !== null)
      const rarest = counted.length ? counted.reduce((a, b) => (b.population! < a.population! ? b : a)) : null
      return { name, n: list.length, rarest, aka: [...new Set(list.map(c => c.name))].filter(x => x !== name) }
    }).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name))
  }, [cards])
  const ql = q.trim().toLowerCase()
  const shown = rows.filter(r => !ql || [r.name, ...r.aka].some(n => n.toLowerCase().includes(ql)))
  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet chars" role="dialog" aria-modal="true" aria-labelledby="ct" onClick={e => e.stopPropagation()}>
        <header className="chars-head">
          <h2 id="ct">Characters</h2>
          <button className="close" onClick={onClose} aria-label="Close">×</button>
        </header>
        <input className="search" type="search" autoFocus placeholder="Search a character" value={q} onChange={e => setQ(e.target.value)} aria-label="Search characters" />
        <p className="chars-note">{shown.length} characters, most prize cards first. Pick one to see all their cards, rarest first.</p>
        <ul className="chars-list">
          {shown.map(r => (
            <li key={r.name}>
              <button onClick={() => onPick(r.name)}>
                <span className="c-name">{r.name}{r.aka.length > 0 && <small className="c-aka"> also {r.aka.join(', ')}</small>}</span>
                <span className="c-meta">{r.n} {r.n === 1 ? 'card' : 'cards'}{r.rarest && <> · rarest {r.rarest.population!.toLocaleString()}{r.rarest.partial ? '+' : ''}</>}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** Everything that explains the numbers, kept off the main page. */
function InfoPanel({ onClose, onPick }: { onClose: () => void; onPick: (c: CardView) => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet info" role="dialog" aria-modal="true" aria-labelledby="it" onClick={e => e.stopPropagation()}>
        <header className="chars-head">
          <h2 id="it">How to read this site</h2>
          <button className="close" onClick={onClose} aria-label="Close">×</button>
        </header>
        <div className="info-body">
          <div className="info-facts"><FactsPanel onPick={c => { onClose(); onPick(c) }} /></div>
          <section>
            <h3>The numbers</h3>
            <ul className="legend">
              <li><span className="lg-n">120</span><span className="lg-t"><b>Counted</b>from the official event pages</span></li>
              <li><span className="lg-n">120<i>+</i></span><span className="lg-t"><b>At least</b>some ways to get the card can’t be counted</span></li>
              <li><span className="lg-n"><i>≈</i>120</span><span className="lg-t"><b>Estimate</b>from attendance, venue-days or pack odds</span></li>
            </ul>
          </section>
          <section>
            <h3>How cards are counted</h3>
            <p>Copies = players who reach the prize tier × copies each × number of events. Counts assume every event fills each prize tier, and tiers stack (the Top 8 also get the Top 16 prizes).</p>
            <p>“Include upcoming events” in Filters adds events that haven’t happened yet. Turn it off to see only what has been handed out so far.</p>
          </section>
          <section>
            <h3>Estimates</h3>
            <ul className="info-list">
              <li><b>Store Championships</b>: the official site doesn’t say how many stores ran one, so they’re shown as a separate estimate.</li>
              <li><b>Prize walls</b>: lower-tier items (alt-arts, single promos, Regional Finalist Card Sets) at up to 4 per venue-day, high-tier items (serial cards, jumbo cards, uncut sheets) at 1.</li>
              <li><b>Side tournaments</b> that only list a Champion prize: about 2 per venue (range 1 to 4).</li>
              <li><b>Random Championship packs</b>: every card in a pack is assumed to have the same chance.</li>
              <li><b>Store events</b> (pre-releases, anniversary and winner events): the number of stores isn’t published, so these stay unknown.</li>
            </ul>
          </section>
          <section>
            <h3>Sources</h3>
            <p>Data read from the official <a href="https://en.onepiece-cardgame.com/events/" target="_blank" rel="noreferrer">events</a> and <a href="https://en.onepiece-cardgame.com/events/list_end.php" target="_blank" rel="noreferrer">past events</a> pages (English version, December 2026). Serial print runs come from the numbering on the official card images, and artist names from the credit printed on each card. Each card’s panel links to the pages it was counted from.</p>
            <p>Card names and images belong to their rights holders; images load from the official site. Edited previews are labelled on the card.</p>
          </section>
        </div>
      </div>
    </div>
  )
}

/** Opens a card in the panel on a plain click; other clicks (new tab and so on) follow the link. */
const pickHandler = (c: CardView, onOpen: (c: CardView) => void) => (e: React.MouseEvent) => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault(); onOpen(c)
}

/** The card panel's collection and wishlist buttons, with links to both pages. */
function DetailOwn({ id }: { id: string }) {
  const l = useLists()
  const own = l.collection.has(id), want = l.wishlist.has(id)
  return (
    <div className="d-own">
      <button className={`own-wide${own ? ' on' : ''}`} aria-pressed={own} onClick={() => l.collection.toggle(id)}>{own ? '✓ In my collection' : '+ Add to my collection'}</button>
      {!own && <button className={`wish-wide${want ? ' on' : ''}`} aria-pressed={want} onClick={() => l.wishlist.toggle(id)}>{want ? '♥ On my wishlist' : '♡ Add to wishlist'}</button>}
      <span className="d-own-links">
        {l.collection.ids.size > 0 && <a href={COLLECTION_HREF}>My collection ({l.collection.ids.size})</a>}
        {l.wishlist.ids.size > 0 && <a href={WISHLIST_HREF}>Wishlist ({l.wishlist.ids.size})</a>}
      </span>
    </div>
  )
}

const cardLabel = (id: string) => { const c = BY_ID.get(id); return c ? `${c.name} ${c.cardNumber} ${c.variant}` : 'this card' }

/** Adds a card to (or removes it from) the visitor's collection. */
function OwnButton({ id, compact = false }: { id: string; compact?: boolean }) {
  const l = useLists()
  const on = l.collection.has(id)
  return (
    <button className={`own${on ? ' on' : ''}${compact ? ' own-sm' : ''}`} aria-pressed={on} onClick={e => { e.preventDefault(); e.stopPropagation(); l.collection.toggle(id) }}
      title={on ? 'In your collection. Tap to remove' : 'Add to your collection'} aria-label={on ? `Remove ${cardLabel(id)} from your collection` : `Add ${cardLabel(id)} to your collection`}>
      <span aria-hidden="true">{on ? '✓' : '+'}</span>
    </button>
  )
}

/** Adds a card to (or removes it from) the visitor's wishlist. Hidden once the card is in the collection. */
function WishButton({ id, compact = false }: { id: string; compact?: boolean }) {
  const l = useLists()
  if (l.collection.has(id)) return null
  const on = l.wishlist.has(id)
  return (
    <button className={`wish${on ? ' on' : ''}${compact ? ' wish-sm' : ''}`} aria-pressed={on} onClick={e => { e.preventDefault(); e.stopPropagation(); l.wishlist.toggle(id) }}
      title={on ? 'On your wishlist. Tap to remove' : 'Add to your wishlist'} aria-label={on ? `Remove ${cardLabel(id)} from your wishlist` : `Add ${cardLabel(id)} to your wishlist`}>
      <span aria-hidden="true">{on ? '♥' : '♡'}</span>
    </button>
  )
}

function CardTile({ c, f, onOpen }: { c: CardView; f: Filters; onOpen: (c: CardView) => void }) {
  const counts = useMarketCounts()
  return (
    <>
    <a className="card" href={cardHref(c)} onClick={pickHandler(c, onOpen)}>
      <div className="img"><CardImage card={c} />{c.imageNote && <span className="img-badge">Edited preview</span>}</div>
      <div className="info">
        <span className="meta">{c.cardNumber} · {c.variant}</span>
        <span className="name" title={c.name}>{c.name.split(/(?<=[.\-"])/).map((part, i) => <span key={i}>{i > 0 && <wbr />}{part}</span>)}</span>
        <span className="pop">{c.population === null && c.estimate ? <><b>≈{c.estimate.mid.toLocaleString()}</b> copies, estimate</> : <><b>{fmt(c.population)}{c.partial && c.population !== null ? '+' : ''}</b> {c.populationOverride ? (c.populationOverride.note.startsWith('Serial print run') ? 'copies, serial print run' : 'copies, set by hand') : c.population !== null && (c.population === 1 && !c.partial ? 'copy' : 'copies')}</>}</span>
        {c.printRun && <span className="pnote">of {c.printRun.toLocaleString()} printed</span>}
        <MarketBadges n={counts?.get(c.id)} />
        {(() => { const g = gradedFor(c.id)[0]; return g && <span className="psa">{g.grader} 10: {(g.grades['10'] ?? 0).toLocaleString()} of {g.total.toLocaleString()} graded</span> })()}
        {c.estimate && c.population !== null && <span className="est">≈{c.estimate.mid.toLocaleString()} with estimates</span>}
        {narrowed(f) && (() => { const sp = selectionPopulation(c, f); return <span className="sel">{sp.est ? '≈' : ''}{fmt(sp.n)} in this selection{sp.est ? ' (estimate)' : ''}</span> })()}
        {(() => { const src = sourcesOf(c); return <span className="from" title={src.join('\n')}>{src.join('; ')}</span> })()}
      </div>
    </a>
    <span className="tile-btns"><OwnButton id={c.id} /><WishButton id={c.id} /></span>
    </>
  )
}

/** One tile for several cards with the same artwork: the first card's picture, the combined count, and a link to each version. */
function ArtGroupTile({ cards, f, onOpen }: { cards: CardView[]; f: Filters; onOpen: (c: CardView) => void }) {
  const lead = cards[0]
  // Counted copies, or the estimate for cards that only have one (e.g. manga rares).
  const countOf = (c: CardView) => c.population ?? c.estimate?.mid ?? null
  const known = cards.filter(c => countOf(c) !== null)
  const total = known.length ? known.reduce((n, c) => n + countOf(c)!, 0) : null
  const approx = cards.some(c => c.population === null && c.estimate)
  const plus = total !== null && cards.some(c => countOf(c) === null || c.partial)
  const sel = narrowed(f) ? cards.map(c => selectionPopulation(c, f)) : []
  const selN = sel.some(x => x.n !== null) ? sel.reduce((n, x) => n + (x.n ?? 0), 0) : null
  const selEst = sel.some(x => x.est)
  const counts = useMarketCounts()
  const market = counts && cards.reduce((t, c) => { const n = counts.get(c.id); return n ? { sale: t.sale + n.sale, wanted: t.wanted + n.wanted } : t }, { sale: 0, wanted: 0 })
  return (
    <div className="card card-group">
      <a className="card-hit" href={cardHref(lead)} onClick={pickHandler(lead, onOpen)}>
        <div className="img"><CardImage card={lead} /><span className="img-badge stack-badge">{cards.length} versions</span></div>
        <div className="info">
          <span className="meta">{lead.cardNumber} · same artwork</span>
          <span className="name" title={lead.name}>{lead.name.split(/(?<=[.\-"])/).map((part, i) => <span key={i}>{i > 0 && <wbr />}{part}</span>)}</span>
          <span className="pop"><b>{approx && total !== null ? '≈' : ''}{fmt(total)}{plus ? '+' : ''}</b> {total !== null && (approx ? 'copies in all, estimate' : 'copies in all')}</span>
          {narrowed(f) && <span className="sel">{selEst ? '≈' : ''}{fmt(selN)} in this selection{selEst ? ' (estimate)' : ''}</span>}
          <MarketBadges n={market ?? undefined} />
        </div>
      </a>
      <ul className="versions" aria-label={`Versions of ${lead.cardNumber} ${lead.name}`}>
        {cards.map(c => (
          <li key={c.id}>
            <a href={cardHref(c)} onClick={pickHandler(c, onOpen)} title={c.description ?? c.variant}>
              <span className={`vchip v-${slug(c.variant)}`}>{SHORT_VARIANT[c.variant] ?? c.variant}</span>
              <span className="v-desc">{sourcesOf(c).join('; ') || c.description}</span>
              <b className="v-n">{c.population === null && c.estimate ? `≈${c.estimate.mid.toLocaleString()}` : `${fmt(c.population)}${c.partial && c.population !== null ? '+' : ''}`}</b>
            </a>
            <WishButton id={c.id} compact />
            <OwnButton id={c.id} compact />
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Lets the phone's Back button close a panel: opening it adds a history entry (same address),
 * Back removes that entry and closes the panel, and closing it from the page removes the entry too.
 */
function useBackCloses(name: string, isOpen: boolean, close: () => void) {
  const pushed = useRef(false)
  const closeRef = useRef(close)
  useEffect(() => { closeRef.current = close })
  useEffect(() => {
    if (isOpen && !pushed.current) {
      history.pushState({ ...history.state, panel: name }, '')
      pushed.current = true
    } else if (!isOpen && pushed.current) {
      pushed.current = false
      if (history.state?.panel === name) history.back()
    }
  }, [isOpen, name])
  useEffect(() => {
    const onPop = () => { if (pushed.current && history.state?.panel !== name) { pushed.current = false; closeRef.current() } }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [name])
}

/** Rarest first: counted copies, else the estimate; unknown last. */
const rarity = rarityCount

/** Collection progress: how many of each kind of prize card are in a list, out of all there are. */
const PROGRESS_ALWAYS: Variant[] = ['Top 8 alt art', 'Top 16 alt art', 'Top 32 alt art', 'Top 64 alt art']
const VARIANT_TOTALS = new Map<Variant, number>()
for (const c of ALL_CARDS) VARIANT_TOTALS.set(c.variant, (VARIANT_TOTALS.get(c.variant) ?? 0) + 1)
function Progress({ cards }: { cards: CardView[] }) {
  const have = new Map<Variant, number>()
  for (const c of cards) have.set(c.variant, (have.get(c.variant) ?? 0) + 1)
  const row = (v: Variant) => {
    const n = have.get(v) ?? 0, total = VARIANT_TOTALS.get(v) ?? 0
    return (
      <li key={v} className={n === total && total > 0 ? 'done' : ''}>
        <span className="pg-label">{SHORT_VARIANT[v] ?? v}</span>
        <span className="pg-n"><b>{n}</b>/{total}</span>
        <span className="pg-bar" aria-hidden="true"><span style={{ width: `${total ? (n / total) * 100 : 0}%` }} /></span>
      </li>
    )
  }
  const main = VARIANTS.filter(v => PROGRESS_ALWAYS.includes(v))
  const others = VARIANTS.filter(v => !PROGRESS_ALWAYS.includes(v) && have.has(v))
  return (
    <>
      <ul className="progress" aria-label="Top cut progress">{main.map(row)}</ul>
      {others.length > 0 && (
        <details className="pg-more">
          <summary>Other kinds ({others.length})</summary>
          <ul className="progress">{others.map(row)}</ul>
        </details>
      )}
    </>
  )
}

const KIND_NAME = (v: Variant) => SHORT_VARIANT[v] ?? v
const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`

/**
 * Cards to look for next, each with a reason drawn from the collection itself: the kind of card, the artwork,
 * the character or the event the collector already leans towards. The closest to complete comes first.
 */
function suggestions(cards: CardView[]): { card: CardView; why: string }[] {
  const ids = new Set(cards.map(c => c.id))
  const findable = (c: CardView) => !ids.has(c.id) && rarity(c) !== Infinity
  const easiest = (a: CardView, b: CardView) => rarity(b) - rarity(a)
  // Each group: what the collector has of it, what's left, and how to say why.
  const groups: { have: number; total: number; left: CardView[]; why: (c: CardView, left: number) => string }[] = []
  const add = (pool: CardView[], why: (c: CardView, left: number) => string, minHave = 1) => {
    const have = pool.filter(c => ids.has(c.id)).length
    const left = pool.filter(findable).sort(easiest)
    if (have >= minHave && left.length) groups.push({ have, total: pool.length, left, why })
  }
  for (const g of groupByArt(ALL_CARDS)) {
    if (g.length < 2) continue
    const art = `${g[0].name} ${g[0].cardNumber}`
    add(g, (c, n) => {
      const have = g.length - n
      return n === 1 ? `The last version of the ${art} artwork you need: you have the other ${plural(have, 'one')}.`
        : `You have ${have} of the ${g.length} ${art} versions. This ${KIND_NAME(c.variant)} is the easiest of the ${n} left.`
    })
  }
  for (const v of VARIANTS) {
    const pool = ALL_CARDS.filter(c => c.variant === v)
    add(pool, (_, n) => {
      const have = pool.length - n
      return n === 1 ? `The only ${KIND_NAME(v)} card you're missing. You have the other ${have}!`
        : `You have ${have} of the ${pool.length} ${KIND_NAME(v)} cards. This is the most common of the ${n} you're missing.`
    }, 2)
  }
  const chars = new Map<string, CardView[]>()
  for (const c of ALL_CARDS) chars.set(c.name, [...(chars.get(c.name) ?? []), c])
  for (const [name, pool] of chars) {
    add(pool, (_, n) => {
      const have = pool.length - n
      return n === 1 ? `The one ${name} card you don't have yet. You have the other ${have}.`
        : `You have ${plural(have, `${name} card`)}. This is the easiest of the ${n} ${name} cards you don't have.`
    }, 2)
  }
  const byEvent = new Map<string, { name: string; pool: CardView[] }>()
  for (const c of ALL_CARDS) for (const e of new Set(c.obtain.map(o => o.event))) {
    const x = byEvent.get(e.id) ?? { name: e.name, pool: [] }
    x.pool.push(c); byEvent.set(e.id, x)
  }
  for (const { name, pool } of byEvent.values()) {
    if (pool.length < 3) continue
    add(pool, (_, n) => {
      const have = pool.length - n
      return n === 1 ? `The last prize card from ${name} you need. You have the other ${have}.`
        : `You have ${have} of the ${pool.length} prize cards from ${name}. This is the most common one you're missing.`
    }, 2)
  }
  // Closest to complete first; ties go to the bigger group, since finishing it says more.
  groups.sort((a, b) => b.have / b.total - a.have / a.total || b.total - a.total)
  const out: { card: CardView; why: string }[] = []
  const seen = new Set<string>()
  // One card from each group, then a second round, so "Another" shows a new reason before repeating one.
  for (let round = 0; round < 3 && out.length < 15; round++) {
    for (const g of groups) {
      const c = g.left.find(c => !seen.has(c.id))
      if (!c) continue
      seen.add(c.id)
      out.push({ card: c, why: round === 0 ? g.why(c, g.left.length) : g.why(c, g.left.length).replace(/This is the (most common|easiest)[^.]*\./, 'Another one to look for.').replace(/This (\S+) is the easiest of the (\d+) left\./, 'Another of the $2 left.') })
      if (out.length >= 15) break
    }
  }
  if (!out.length) {
    const c = ALL_CARDS.filter(c => c.variant === 'Top 8 alt art' && findable(c)).sort(easiest)[0]
    if (c) out.push({ card: c, why: 'Starting on Top 8 cards? This is the most common one.' })
  }
  return out
}

/** A card to look for next, with a personal reason and a button for another. */
function Insights({ cards, mine, onOpen }: { cards: CardView[]; mine: boolean; onOpen: (c: CardView) => void }) {
  const tips = mine ? suggestions(cards) : []
  const [ti, setTi] = useState(0)
  if (!tips.length) return null
  const tip = tips[ti % Math.max(tips.length, 1)]
  return (
    <div className="insights">
      {tip && (
        <section className="ins ins-tip">
          <h3>Missing from your collection</h3>
          <div className="tip">
            <a className="tip-img" href={cardHref(tip.card)} onClick={pickHandler(tip.card, onOpen)}><CardImage card={tip.card} /></a>
            <div className="tip-body">
              <a className="tip-name" href={cardHref(tip.card)} onClick={pickHandler(tip.card, onOpen)}>{tip.card.name} {tip.card.cardNumber}</a>
              <span className="tip-meta">{tip.card.variant} · {fmt(tip.card.population ?? tip.card.estimate?.mid ?? null)}{tip.card.population === null ? ' (estimate)' : ''} {(tip.card.population ?? tip.card.estimate?.mid) === 1 ? 'copy' : 'copies'}</span>
              <span className="tip-why">{tip.why}</span>
              <span className="tip-btns"><WishButton id={tip.card.id} /><OwnButton id={tip.card.id} />{tips.length > 1 && <button className="link" onClick={() => setTi(i => i + 1)}>Another</button>}</span>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

/** "Motzo" → "Motzo's collection", but a name that already says it ("MotzoCollection") stays as it is. */
const listTitle = (name: string, noun: string) => new RegExp(`${noun}$`, 'i').test(name.trim()) ? name.trim() : `${name.trim()}'s ${noun}`

const LIST_TEXT: Record<ListKind, { mine: string; theirs: (n: string) => string; add: string; empty: string; shareTitle: (n: string) => string }> = {
  collection: {
    mine: 'My Personal Collection', theirs: n => listTitle(n, 'collection'), add: 'to my collection',
    empty: 'No cards yet. Tap + on any card, or “Add to my collection” in a card’s panel, to start your collection.',
    shareTitle: n => n ? (/collection$/i.test(n) ? `${n}: a One Piece prize card collection` : `${n}'s One Piece prize card collection`) : 'My One Piece prize card collection',
  },
  wishlist: {
    mine: 'My Wishlist', theirs: n => listTitle(n, 'wishlist'), add: 'to my wishlist',
    empty: 'Your wishlist is empty. Tap ♡ on any card you want, or “Add to wishlist” in a card’s panel.',
    shareTitle: n => n ? (/wishlist$/i.test(n) ? `${n}: a One Piece prize card wishlist` : `${n}'s One Piece prize card wishlist`) : 'My One Piece prize card wishlist',
  },
}

function Wheel({ className = 'wheel' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
        <circle cx="50" cy="50" r="30" /><circle cx="50" cy="50" r="9" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map(a => <line key={a} x1="50" y1="41" x2="50" y2="4" transform={`rotate(${a} 50 50)`} />)}
      </g>
      <g fill="currentColor">{[0, 45, 90, 135, 180, 225, 270, 315].map(a => <circle key={a} cx="50" cy="4" r="5" transform={`rotate(${a} 50 50)`} />)}</g>
    </svg>
  )
}

/** The visitor's collection or wishlist, or one someone shared by link. */
function ListPage({ kind, f, onOpen, topRef }: { kind: ListKind; f: Filters; onOpen: (c: CardView) => void; topRef: React.RefObject<HTMLElement | null> }) {
  const l = useLists()
  const list = l[kind]
  const text = LIST_TEXT[kind]
  const [hash, setHash] = useState(() => location.hash)
  useEffect(() => {
    const on = () => setHash(location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const shared = readShared(hash, BY_CODE)
  const ids = shared ? shared.ids : [...list.ids]
  const cards = ids.map(id => BY_ID.get(id)).filter((c): c is CardView => !!c).sort((a, b) => rarity(a) - rarity(b) || a.cardNumber.localeCompare(b.cardNumber))
  const rarest = cards.find(c => rarity(c) !== Infinity)
  const chars = new Map<string, number>()
  for (const c of cards) chars.set(c.name, (chars.get(c.name) ?? 0) + 1)
  const topChar = [...chars].sort((a, b) => b[1] - a[1])[0]
  const link = location.origin + LIST_HREF[kind] + shareHash(cards.map(c => c.id), l.name)
  const [note, setNote] = useState('')
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setNote('Link copied') } catch { setNote('Copy the link below') }
    setTimeout(() => setNote(''), 2500)
  }
  const who = l.name.trim()
  const copiesOf = (c: CardView) => c.population !== null ? `${fmt(c.population)}${c.partial ? '+' : ''} ${c.population === 1 ? 'copy' : 'copies'}` : c.estimate ? `≈${c.estimate.mid.toLocaleString()} copies` : 'count unknown'
  const message = kind === 'collection'
    ? `Check out ${!who ? 'my One Piece prize card collection' : /collection$/i.test(who) ? `${who}, my One Piece prize card collection,` : `${who}'s One Piece prize card collection`} on OPGrails: ${cards.length} ${cards.length === 1 ? 'card' : 'cards'}${rarest ? `, including ${rarest.name} ${rarest.cardNumber} ${rarest.variant} (${copiesOf(rarest)} given out)` : ''}.`
    : `Check out ${!who ? 'my One Piece prize card wishlist' : /wishlist$/i.test(who) ? `${who}, my One Piece prize card wishlist,` : `${who}'s One Piece prize card wishlist`} on OPGrails: ${cards.length} ${cards.length === 1 ? 'card' : 'cards'} wanted${rarest ? `, rarest ${rarest.name} ${rarest.cardNumber} (${copiesOf(rarest)})` : ''}.`
  /** A picture of the three rarest cards, for the share sheet and for download. */
  const picture = () => {
    const have = (v: Variant) => cards.filter(c => c.variant === v).length
    // The card count, up to two Top cut counts the collector has started on, and manga rares (a 0 says nothing worth sharing).
    const stats: ShareStat[] = kind === 'collection'
      ? [{ value: String(cards.length), label: cards.length === 1 ? 'Prize card' : 'Prize cards' },
        ...PROGRESS_ALWAYS.filter(v => have(v) > 0).slice(0, 2).map(v => ({ value: `${have(v)}/${VARIANT_TOTALS.get(v) ?? 0}`, label: SHORT_VARIANT[v] ?? v })),
        ...(have('Manga rare') > 0 ? [{ value: `${have('Manga rare')}/${VARIANT_TOTALS.get('Manga rare') ?? 0}`, label: 'Manga' }] : [])]
      : [{ value: String(cards.length), label: cards.length === 1 ? 'Card wanted' : 'Cards wanted' }]
    const title = kind === 'collection' ? (who ? listTitle(who, 'collection') : 'My collection') : (who ? listTitle(who, 'wishlist') : 'My wishlist')
    return shareImage({
      name: title, badge, stats, label: kind === 'collection' ? (front ? 'picked' : 'rarest') : 'wanted', format,
      cards: showcase.map(c => ({ name: c.name, cardNumber: c.cardNumber, variant: SHORT_VARIANT[c.variant] ?? c.variant, copies: copiesOf(c), img: imgSrc(c) || null })),
    })
  }
  // Picture options: its shape, the card in front and the collector title on the gold plaque.
  const [frontId, setFrontId] = useState('')
  // The chosen front card, when it's still in the list and isn't already the rarest one in front.
  const front = frontId && frontId !== cards[0]?.id ? cards.find(c => c.id === frontId) : undefined
  const showcase = front ? [front, ...cards.filter(c => c !== front).slice(0, 2)] : cards.slice(0, 3)
  const [format, setFormat] = useState<ShareFormat>(() => matchMedia('(max-width: 700px)').matches ? 'portrait' : 'wide')
  const idKey = ids.join(',')
  const titles = useMemo(() => titlesFor(cards.map(c => ({ name: c.name, variant: c.variant, copies: rarity(c) })), kind),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the card ids decide the titles
    [kind, idKey])
  // The title that best matches the cards, unless the collector picked another that still fits.
  const [pickedBadge, setBadge] = useState('')
  const badge = titles.includes(pickedBadge) ? pickedBadge : titles[0] ?? ''
  const fileName = `opgrails-${kind}-${format}.png`
  // A live preview of the share picture, redrawn shortly after the cards, the name or the options change.
  const [preview, setPreview] = useState<{ key: string; url: string; blob: Blob } | null>(null)
  const previewKey = shared || !cards.length ? '' : `${who}|${showcase.map(c => c.id).join(',')}|${cards.length}|${format}|${badge}`
  useEffect(() => {
    if (!previewKey) return
    let url = '', stale = false
    const t = setTimeout(async () => {
      const blob = await picture()
      if (stale || !blob) return
      url = URL.createObjectURL(blob)
      setPreview({ key: previewKey, url, blob })
    }, 300)
    return () => { stale = true; clearTimeout(t); if (url) URL.revokeObjectURL(url) }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- previewKey covers everything the picture shows
  }, [previewKey])
  // The buttons use the picture already drawn for the preview, so the browser still counts the tap
  // when the share sheet or download starts (phones drop it after a second or so of drawing).
  const pictureNow = async () => preview?.key === previewKey ? preview.blob : picture()
  // Shown full size when the browser can't save files (the in-app browsers of Instagram, Facebook, TikTok…):
  // pressing and holding the picture saves it there.
  const [viewer, setViewer] = useState('')
  // A data: address, which in-app browsers' press-and-hold menus save more reliably than a blob: one.
  const showViewer = (blob: Blob) => { const r = new FileReader(); r.onload = () => setViewer(String(r.result)); r.readAsDataURL(blob) }
  const closeViewer = () => setViewer('')
  const share = async () => {
    if (!navigator.share) { copy(); return }
    const blob = await pictureNow()
    const file = blob && new File([blob], fileName, { type: 'image/png' })
    const data: ShareData = { title: text.shareTitle(who), text: `${message}\n${link}`, ...(file && navigator.canShare?.({ files: [file] }) ? { files: [file] } : { url: link }) }
    try { await navigator.share(data) } catch { /* closed */ }
  }
  const download = async () => {
    const blob = await pictureNow()
    if (!blob) { setNote('Your browser could not make the picture'); return }
    if (IN_APP_BROWSER) { showViewer(blob); return }
    // Phones: the share sheet with only the picture offers Save Image (iPhone) or saving to the gallery (Android),
    // which puts it in Photos; a download would land in Files, or nowhere.
    const file = new File([blob], fileName, { type: 'image/png' })
    if (TOUCH && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }) } catch (e) { if ((e as Error).name !== 'AbortError') showViewer(blob) }
      return
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = fileName
    if (!CAN_DOWNLOAD) { URL.revokeObjectURL(a.href); showViewer(blob); return }
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 60000)
  }
  /** Puts the picture on the clipboard, to paste into a post or a chat. */
  const copyPicture = async () => {
    try {
      // The picture goes in as a promise so Safari still counts the tap while it's fetched.
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': pictureNow().then(b => b ?? Promise.reject(new Error('no picture'))) })])
      setNote('Picture copied')
    } catch { setNote('Your browser could not copy the picture; use Save picture') }
    setTimeout(() => setNote(''), 2500)
  }
  const copyMessage = async () => {
    try { await navigator.clipboard.writeText(`${message}\n${link}`); setNote('Message copied') } catch { setNote('Copy the link below') }
    setTimeout(() => setNote(''), 2500)
  }
  const missing = shared ? cards.filter(c => !list.has(c.id) && !(kind === 'wishlist' && l.collection.has(c.id))).length : 0
  const other: ListKind = kind === 'collection' ? 'wishlist' : 'collection'
  const [kindFilter, setKindFilter] = useState<Variant | ''>('')
  const [sortBy, setSortBy] = useState<'rarest' | 'common' | 'number' | 'added'>('rarest')
  const kinds = VARIANTS.filter(v => cards.some(c => c.variant === v))
  const order = new Map(ids.map((id, i) => [id, i]))
  const shownCards = cards.filter(c => !kindFilter || c.variant === kindFilter).sort((a, b) =>
    sortBy === 'common' ? rarity(b) - rarity(a)
    : sortBy === 'number' ? a.cardNumber.localeCompare(b.cardNumber)
    : sortBy === 'added' ? (order.get(b.id) ?? 0) - (order.get(a.id) ?? 0)
    : rarity(a) - rarity(b) || a.cardNumber.localeCompare(b.cardNumber))
  const top8 = cards.filter(c => c.variant === 'Top 8 alt art').length
  const top8Total = VARIANT_TOTALS.get('Top 8 alt art') ?? 0
  const mine = !shared
  return (
    <>
    <header className="top top-list" ref={topRef}>
      <div className="hero" aria-hidden="true" />
      <div className="wrap tl-in">
        <a className="tl-brand" href={ROOT} aria-label="OPGrails home"><Wheel className="wheel tl-wheel" /><span><span className="brand-op">OP</span>Grails</span></a>
        <div className="tl-title">
            <p className="col-kicker">{kind === 'collection' ? (mine ? 'Your collection' : 'Shared collection') : (mine ? 'Your wishlist' : 'Shared wishlist')}</p>
            <h2>{shared ? text.theirs(shared.name || 'A collector') : text.mine}</h2>
            {cards.length > 0 && (
              <p className="col-sum">
                <b>{cards.length}</b> {cards.length === 1 ? 'card' : 'cards'}
                {rarest && <> · rarest <b>{fmt(rarest.population ?? rarest.estimate?.mid ?? null)}</b> {rarity(rarest) === 1 ? 'copy' : 'copies'} <span className="col-sum-card">({rarest.name} {rarest.cardNumber})</span></>}
                {kind === 'collection' && <> · Top 8 <b>{top8}</b>/{top8Total}</>}
                {topChar && topChar[1] > 1 && <span className="col-sum-card"> · most {topChar[0]}</span>}
              </p>
            )}
        </div>
        <nav className="col-crumbs tl-links">
          <a href={ROOT}>← All cards</a>
          <MarketMenu className="tl-mm" />
          {mine && <a href={LIST_HREF[other]}>{other === 'wishlist' ? `♡ Wishlist (${l.wishlist.ids.size})` : `★ My collection (${l.collection.ids.size})`}</a>}
        </nav>
      </div>
    </header>
    <main className="wrap collection">
      <div className="col-layout">
        <div className="col-main">
          {cards.length === 0 ? (
            <div className="col-empty">
              <p className="empty">{shared ? 'This link has no cards in it.' : text.empty}</p>
              {mine && <a className="own-wide" href={ROOT}>Browse all cards</a>}
            </div>
          ) : (
            <>
              <div className="col-tools">
                <div className="col-kinds" role="group" aria-label="Show">
                  <button className="chip" aria-pressed={kindFilter === ''} onClick={() => setKindFilter('')}>All <span className="n">{cards.length}</span></button>
                  {kinds.map(v => <button key={v} className="chip" aria-pressed={kindFilter === v} onClick={() => setKindFilter(kindFilter === v ? '' : v)}>{SHORT_VARIANT[v] ?? v} <span className="n">{cards.filter(c => c.variant === v).length}</span></button>)}
                </div>
                <label className="sort"><span className="lbl-t">Sort</span>
                  <select value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)}>
                    <option value="rarest">Rarest first</option>
                    <option value="common">Most common first</option>
                    <option value="number">Card number</option>
                    {mine && <option value="added">Recently added</option>}
                  </select>
                </label>
              </div>
              <ul className={`grid col-grid phone-cols-${f.perRowPhone}`} style={{ '--cols': Math.min(f.perRow, 5), '--pcols': f.perRowPhone } as React.CSSProperties}>
                {shownCards.map(c => <li key={c.id}><CardTile c={c} f={EMPTY} onOpen={onOpen} /></li>)}
              </ul>
            </>
          )}
        </div>
        {(cards.length > 0 || shared) && (
          <aside className="col-side">
            {mine && cards.length > 0 && (
              <section className="ins side-share">
                <h3>Share your {kind}</h3>
                <div className="share-formats" role="group" aria-label="Picture shape">
                  {([['wide', 'Wide'], ['portrait', 'Portrait'], ['story', 'Story']] as const).map(([v, t]) => (
                    <button key={v} className="chip" aria-pressed={format === v} onClick={() => setFormat(v)}>
                      <span className={`sf-ico sf-${v}`} aria-hidden="true" />{t}
                    </button>
                  ))}
                </div>
                {preview && (
                  <button className={`share-preview sp-${format}`} onClick={'share' in navigator ? share : download} aria-label="Share this picture">
                    <img src={preview.url} alt={`Share picture: ${text.mine}${badge ? `, ${badge},` : ''} with ${kind === 'collection' ? 'your three rarest cards' : 'your three most wanted cards'}`} width={SHARE_SIZE[format][0]} height={SHARE_SIZE[format][1]} />
                  </button>
                )}
                <label className="col-name">Shared as
                  <input type="text" maxLength={40} placeholder="your name" value={l.name} onChange={e => l.setName(e.target.value)} aria-label="Your name on the shared page" />
                </label>
                {kind === 'collection' && cards.length > 1 && (
                  <label className="col-name share-front">In front
                    <select value={front?.id ?? ''} onChange={e => setFrontId(e.target.value)}>
                      <option value="">Rarest card</option>
                      {cards.slice(1).map(c => <option key={c.id} value={c.id}>{c.name} {c.cardNumber} · {SHORT_VARIANT[c.variant] ?? c.variant}</option>)}
                    </select>
                  </label>
                )}
                <div className="col-name share-title">
                  <span>Title <b>{badge}</b></span>
                  <button className="chip st-roll" onClick={() => setBadge(randomTitle(titles, badge))} title="Roll a new title"><span aria-hidden="true">🎲</span> New title</button>
                </div>
                <div className="col-share-bar">
                  <button className="own-wide" onClick={share}><span aria-hidden="true">↗</span> Share</button>
                  <button className="chip" onClick={download}>Save picture</button>
                  {CAN_COPY_IMAGE && <button className="chip" onClick={copyPicture}>Copy picture</button>}
                  <button className="chip sb-link" onClick={copy}>Copy link</button>
                </div>
                <span className="col-note" role="status">{note}</span>
                {viewer && (
                  <div className="save-view" role="dialog" aria-modal="true" aria-label="Save the picture" onClick={closeViewer}>
                    <p>Press and hold the picture, then choose <b>Save</b> or <b>Add to Photos</b>.</p>
                    <img src={viewer} alt="Your share picture" onClick={e => e.stopPropagation()} />
                    <button className="own-wide" onClick={closeViewer}>Done</button>
                  </div>
                )}
                <p className="share-tag">Posting it? Tag <a href={INSTAGRAM} rel="noopener" target="_blank">@op_grails</a> on Instagram.</p>
                <details className="col-more">
                  <summary>Link and message</summary>
                  <p className="col-msg">“{message}”</p>
                  <input className="col-link" readOnly value={link} aria-label="Share link" onFocus={e => e.currentTarget.select()} />
                  <button className="link" onClick={copyMessage}>Copy message</button>
                  <p className="col-help">On phones, Share sends this message with a picture of your three rarest cards. Pick Portrait for an Instagram or Facebook post, Story for stories and reels. Saved in this browser; share again after adding cards.</p>
                </details>
              </section>
            )}
            {shared && (
              <section className="ins side-share">
                {missing > 0 && <button className="own-wide" onClick={() => list.addAll(cards.map(c => c.id))}>+ Add {missing === cards.length ? 'all' : `the ${missing} I don't have`} {text.add}</button>}
                <a className="chip" href={LIST_HREF[kind]} onClick={() => setHash('')}>{kind === 'collection' ? `My collection (${list.ids.size})` : `My wishlist (${list.ids.size})`}</a>
              </section>
            )}
            {kind === 'collection' && cards.length > 0 && (
              <section className="ins side-progress">
                <h3>Progress</h3>
                <Progress cards={cards} />
              </section>
            )}
            {kind === 'collection' && cards.length > 0 && <Insights cards={cards} mine={mine} onOpen={onOpen} />}
          </aside>
        )}
      </div>
    </main>
    </>
  )
}

/** On the home page: points to the collection and wishlist, with a progress line once there are cards. */
function ListsCallout() {
  const l = useLists()
  const n = l.collection.ids.size
  return (
    <div className="lists-callout">
      <span className="lc-ico" aria-hidden="true">★</span>
      <p>{n === 0
        ? <><b>Track your collection.</b> Tap <b>+</b> on cards you own and <b>♡</b> on cards you want, then share your list.</>
        : <><b>{n} {n === 1 ? 'card' : 'cards'}</b> in your collection</>}</p>
      <a className="lc-link" href={COLLECTION_HREF}>My collection</a>
      <a className="lc-link lc-wish" href={WISHLIST_HREF}>♡ Wishlist{l.wishlist.ids.size > 0 ? ` (${l.wishlist.ids.size})` : ''}</a>
    </div>
  )
}

export default function App() {
  const [f, setF] = useState<Filters>(loadFilters)
  const [open, setOpen] = useState<CardView | null>(cardFromUrl)
  const lists = useListsState()
  // Which page this is, fixed at load: a card opened from the collection page keeps the collection behind it.
  const [page] = useState<ListKind | 'home'>(() => listPageFromUrl() ?? 'home')
  // Each open card has its own address: opening one adds a history entry, so Back closes it.
  useEffect(() => {
    const onPop = () => setOpen(cardFromUrl())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  useEffect(() => {
    const who = page !== 'home' ? readShared(location.hash, BY_CODE)?.name : ''
    document.title = open ? cardTitle(LABELS.get(open.id)!, gradedFor(open.id).length > 0)
      : page === 'collection' ? (who ? `${LIST_TEXT.collection.shareTitle(who)} | OPGrails` : 'My Personal Collection | OPGrails')
      : page === 'wishlist' ? (who ? `${LIST_TEXT.wishlist.shareTitle(who)} | OPGrails` : 'My Wishlist | OPGrails')
      : SITE_TITLE
  }, [open, page])
  const openCard = useCallback((c: CardView) => {
    // A card picked from inside the panel replaces the open one, so Back still returns to the list.
    if (history.state?.card) history.replaceState({ card: true }, '', cardHref(c))
    else history.pushState({ card: true }, '', cardHref(c))
    setOpen(c)
  }, [])
  const closeCard = useCallback(() => {
    if (history.state?.card) history.back()
    else { history.replaceState(null, '', page === 'home' ? ROOT : LIST_HREF[page]); setOpen(null) }
  }, [page])
  const [showFilters, setShowFilters] = useState(false)
  // The slim header shows once the big header has scrolled out of view.
  const topRef = useRef<HTMLElement>(null)
  const [stuck, setStuck] = useState(false)
  // Searching from the slim header jumps back to the start of the results, so the new matches are in view.
  const toResults = () => {
    const r = document.querySelector('.results')
    if (!r) return
    // Stay just past the big header so the slim one (and the search box in it) stays put.
    const y = Math.max(r.getBoundingClientRect().top - 68, (topRef.current?.getBoundingClientRect().bottom ?? 0) + 1) + window.scrollY
    if (window.scrollY > y) window.scrollTo({ top: y })
  }
  useEffect(() => {
    const el = topRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(f)); localStorage.setItem(GROUP_KEY, f.groupArt ? 'on' : 'off') } catch { /* storage unavailable */ } }, [f])
  const pool = f.upcoming ? ALL_CARDS : HELD_CARDS
  const shown = useMemo(() => applyFilters(f.upcoming ? ALL_CARDS : HELD_CARDS, f), [f])
  const [showChars, setShowChars] = useState(false)
  const [showInfo, setShowInfo] = useState(false)
  useBackCloses('filters', showFilters, () => setShowFilters(false))
  useBackCloses('chars', showChars, () => setShowChars(false))
  useBackCloses('info', showInfo, () => setShowInfo(false))
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF(prev => ({ ...prev, [k]: v }))
  const kindEvents = events.filter(e => !f.kind || e.kind === f.kind)
  const years = [...new Set(kindEvents.flatMap(e => eventMonths(e).map(m => m.slice(0, 4))))].sort()
  const months = f.year ? [...new Set(kindEvents.flatMap(e => eventMonths(e)).filter(m => m.startsWith(f.year)).map(m => m.slice(5, 7)))].sort() : []
  const eventOptions = kindEvents.filter(e => !f.year || eventMonths(e).some(m => m.startsWith(f.month ? `${f.year}-${f.month}` : f.year)))
  const pickKind = (k: EventKind | '') => setF(prev => ({ ...prev, kind: k, year: '', month: '', eventId: '' }))
  const pickYear = (y: string) => setF(prev => ({ ...prev, year: prev.year === y ? '' : y, month: '', eventId: '' }))
  const pickMonth = (m: string) => setF(prev => ({ ...prev, month: prev.month === m ? '' : m, eventId: '' }))
  const active = JSON.stringify({ ...f, ...VIEW(EMPTY) }) !== JSON.stringify(EMPTY)
  const groups = useMemo(() => f.groupArt ? groupByArt(shown) : shown.map(c => [c]), [shown, f.groupArt])
  const clearFilters = () => setF({ ...EMPTY, ...VIEW(f) })
  /** The filters in use, each with a way to remove it, shown as tags above the grid. */
  const applied: { key: string; label: string; clear: () => void }[] = [
    ...(f.character ? [{ key: 'ch', label: f.character, clear: () => set('character', '') }] : []),
    ...(f.kind ? [{ key: 'k', label: SHORT_KIND[f.kind] ?? f.kind, clear: () => pickKind('') }] : []),
    ...(f.year ? [{ key: 'y', label: f.month ? `${MONTHS[Number(f.month) - 1]} ${f.year}` : f.year, clear: () => setF(prev => ({ ...prev, year: '', month: '', eventId: '' })) }] : []),
    ...(f.eventId ? [{ key: 'e', label: events.find(e => e.id === f.eventId)?.name ?? 'Event', clear: () => set('eventId', '') }] : []),
    ...f.variants.map(v => ({ key: `v-${v}`, label: SHORT_VARIANT[v] ?? v, clear: () => set('variants', f.variants.filter(x => x !== v)) })),
    ...(f.tier ? [{ key: 't', label: f.tier, clear: () => set('tier', '') }] : []),
    ...(f.region ? [{ key: 'r', label: f.region, clear: () => set('region', '') }] : []),
    ...(f.maxPop !== '' ? [{ key: 'm', label: `Max ${f.maxPop} copies`, clear: () => set('maxPop', '') }] : []),
    ...(!f.upcoming ? [{ key: 'u', label: 'No upcoming events', clear: () => set('upcoming', true) }] : []),
  ]
  // Show the grid in batches: the first BATCH tiles, then more as the end comes into view.
  const [limit, setLimit] = useState(BATCH)
  const [limitFor, setLimitFor] = useState(groups)
  if (limitFor !== groups) { setLimitFor(groups); setLimit(BATCH) }
  const more = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = more.current
    if (!el || limit >= groups.length) return
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) setLimit(n => n + BATCH) }, { rootMargin: '1200px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [limit, groups.length])

  return (
    <ListsContext.Provider value={lists}>
      {page === 'home' && <header className="top" ref={topRef}>
        <div className="hero" aria-hidden="true" />
        <div className="wrap head">
          <Wheel />
          <div>
            <p className="kicker">Prize card log of the Grand Line</p>
            <h1 className="brand"><a href={ROOT}><span className="brand-op">OP</span>Grails</a></h1>
            <p className="lede">How many copies of each One Piece prize card were given out, counted from the official event pages.</p>
          </div>
          <nav className="head-lists" aria-label="My lists">
            <MarketMenu className="head-col" />
            <a className="head-col" href={COLLECTION_HREF}>
              <span aria-hidden="true">★</span> My collection{lists.collection.ids.size > 0 && <b> {lists.collection.ids.size}</b>}
            </a>
            <a className="head-col" href={WISHLIST_HREF}>
              <span aria-hidden="true">♡</span> Wishlist{lists.wishlist.ids.size > 0 && <b> {lists.wishlist.ids.size}</b>}
            </a>
          </nav>
        </div>
        <svg className="waves" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
          <path className="w1" d="M0 40c120 25 240 25 360 0s240-25 360 0 240 25 360 0 240-25 360 0v50H0z" />
          <path className="w2" d="M0 60c120-20 240-20 360 0s240 20 360 0 240-20 360 0 240 20 360 0v30H0z" />
        </svg>
      </header>}
      <div className={`stickbar${stuck ? ' show' : ''}`} aria-hidden={!stuck} inert={!stuck}>
        <div className="wrap sb-in">
          <a className="sb-brand" href={ROOT} onClick={e => { if (page === 'home') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) } }}>
            <span className="brand-op">OP</span>Grails
          </a>
          {page === 'home' ? (
            <>
              <input className="search sb-search" type="search" placeholder="Search name, card number or artist" value={f.q} onChange={e => { set('q', e.target.value); toResults() }} aria-label="Search cards" />
              <span className="sb-count">{shown.length} cards{active && <button className="link" onClick={clearFilters}>Clear filters</button>}</span>
              <label className="sort sb-sort"><span className="lbl-t">Sort</span>
                <select value={f.sort} onChange={e => { set('sort', e.target.value as Sort); toResults() }}>
                  <option value="rarest">Rarest first</option>
                  <option value="common">Most common first</option>
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="number">Card number</option>
                  <option value="name">Name</option>
                </select>
              </label>
            </>
          ) : <span className="sb-gap" />}
          <nav className="sb-lists" aria-label="My lists">
            <MarketMenu className="sb-mm" />
            <a href={COLLECTION_HREF} title="My collection" aria-current={page === 'collection' ? 'page' : undefined}><span aria-hidden="true">★</span><span className="sb-t"> My collection</span>{lists.collection.ids.size > 0 && <b>{lists.collection.ids.size}</b>}</a>
            <a href={WISHLIST_HREF} title="Wishlist" aria-current={page === 'wishlist' ? 'page' : undefined}><span aria-hidden="true">♡</span><span className="sb-t"> Wishlist</span>{lists.wishlist.ids.size > 0 && <b>{lists.wishlist.ids.size}</b>}</a>
          </nav>
          <button className="sb-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top" title="Back to top">↑</button>
        </div>
      </div>

      {page !== 'home' ? <ListPage kind={page} f={f} onOpen={openCard} topRef={topRef} /> : (
      <main className="wrap layout">
        <aside id="filters" className={`filters${showFilters ? ' open' : ''}`} aria-label="Filters">
          <div className="side-head">
            <h2>Filters</h2>
            {active && <button className="link" onClick={clearFilters}>Clear all</button>}
            <button className="close f-close" onClick={() => setShowFilters(false)} aria-label="Close filters">×</button>
          </div>
          <input className="search" type="search" placeholder="Search name, card number or artist" value={f.q} onChange={e => set('q', e.target.value)} aria-label="Search" />
          <label className="switch">
            <input type="checkbox" checked={f.upcoming} onChange={e => set('upcoming', e.target.checked)} />
            <span>Include upcoming events</span>
          </label>
          <button className="chip chip-all" onClick={() => setShowChars(true)}>{f.character ? `Character: ${f.character}` : 'Browse by character'}</button>
          <fieldset>
            <legend>Event type</legend>
            <button className="chip chip-all" aria-pressed={f.kind === ''} onClick={() => pickKind('')}>All event types</button>
            <div className="vgroups">
              {KIND_GROUPS.map(g => (
                <div key={g.label} className="subgroup">
                  <div className="sublabel">{g.label}</div>
                  <div className="chips">
                    {g.kinds.filter(k => KINDS.includes(k)).map(k => <button key={k} className="chip" title={k} aria-pressed={f.kind === k} onClick={() => pickKind(k)}>{SHORT_KIND[k] ?? k}</button>)}
                  </div>
                </div>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Variant</legend>
            <div className="vgroups">
            {VARIANT_GROUPS.map(g => {
              const vs = VARIANTS.filter(v => g.match(v))
              return vs.length > 0 && (
                <div key={g.label} className="subgroup">
                  <div className="sublabel">{g.label}</div>
                  <div className="chips">
                    {vs.map(v => <button key={v} className="chip" title={v} aria-pressed={f.variants.includes(v)} onClick={() => set('variants', toggle(f.variants, v))}>{SHORT_VARIANT[v] ?? v}</button>)}
                  </div>
                </div>
              )
            })}
            </div>
          </fieldset>
          <fieldset>
            <legend>Year</legend>
            <div className="chips">
              {years.map(y => <button key={y} className="chip" aria-pressed={f.year === y} onClick={() => pickYear(y)}>{y}</button>)}
            </div>
          </fieldset>
          {f.year && (
            <fieldset>
              <legend>Month</legend>
              <div className="chips">
                {months.map(m => <button key={m} className="chip" aria-pressed={f.month === m} onClick={() => pickMonth(m)}>{MONTHS[Number(m) - 1]}</button>)}
              </div>
            </fieldset>
          )}
          <label className="field">Event
            <select value={f.eventId} onChange={e => set('eventId', e.target.value)}>
              <option value="">{f.kind ? `All ${f.kind} events` : 'All events'}</option>
              {eventOptions.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </label>
          <label className="field">Prize tier
            <select value={f.tier} onChange={e => set('tier', e.target.value)}>
              <option value="">Any prize tier</option>
              {TIERS.map(t => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="field">Region
            <select value={f.region} onChange={e => set('region', e.target.value)}>
              <option value="">All regions</option>
              {REGIONS.map(r => <option key={r}>{r}</option>)}
            </select>
          </label>
          <label className="field">Max population
            <input type="number" min={0} inputMode="numeric" placeholder="No limit" value={f.maxPop} onChange={e => set('maxPop', e.target.value)} />
          </label>
          <button className="done" onClick={() => setShowFilters(false)}>Show {shown.length} cards</button>
        </aside>

        <div className="results">
          <ListsCallout />
          <div className="bar">
            <button className="toggle" aria-expanded={showFilters} aria-controls="filters" onClick={() => setShowFilters(v => !v)} aria-label={active ? 'Filters (some active)' : 'Filters'}>
              <svg className="toggle-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M6 12h12M10 19h4" /></svg>
              <span>Filters</span>{active && <span className="toggle-dot" aria-hidden="true" />}
            </button>
            <input className="search bar-search" type="search" placeholder="Search name, card number or artist" value={f.q} onChange={e => set('q', e.target.value)} aria-label="Search cards" />
            <p className="count">
              {shown.length} of {pool.length} cards{!f.upcoming && <span className="count-note"> · upcoming events left out</span>}
              {active && <button className="link" onClick={clearFilters}>Clear filters</button>}
            </p>
            <button className="info-btn" onClick={() => setShowInfo(true)} data-umami-event="Info panel" data-umami-event-from="header" aria-label="How to read this site" title="How to read this site">i</button>
            <label className="sort per-wide"><span className="lbl-t">Per row</span>
              <select value={f.perRow} onChange={e => set('perRow', Number(e.target.value))}>
                {[3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label className="sort per-phone"><span className="lbl-t">Per row</span>
              <select value={f.perRowPhone} onChange={e => set('perRowPhone', Number(e.target.value))}>
                {[2, 3, 4].map(n => <option key={n} value={n}>{n} per row</option>)}
              </select>
            </label>
            <label className="sort sort-by"><span className="lbl-t">Sort</span>
              <select value={f.sort} onChange={e => set('sort', e.target.value as Sort)}>
                <option value="rarest">Rarest first</option>
                <option value="common">Most common first</option>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="number">Card number</option>
                <option value="name">Name</option>
              </select>
            </label>
            <button className="chip group-art" aria-pressed={f.groupArt} onClick={() => set('groupArt', !f.groupArt)} title="Show cards that share the same artwork (Champion, Finalist, Top 8 and so on) as one tile">Group<span className="lbl-t"> by artwork</span>{f.groupArt && groups.length !== shown.length && <span className="grp-n"> · {groups.length}</span>}</button>
          </div>
          {applied.length > 0 && (
            <ul className="applied" aria-label="Filters in use">
              {applied.map(a => <li key={a.key}><button className="chip applied-tag" onClick={a.clear} aria-label={`Remove filter: ${a.label}`}>{a.label} <span aria-hidden="true">✕</span></button></li>)}
            </ul>
          )}
        {shown.length === 0 ? (
          <p className="empty">No cards match these filters.</p>
        ) : (
          <ul className={`grid phone-cols-${f.perRowPhone}`} style={{ '--cols': f.perRow, '--pcols': f.perRowPhone } as React.CSSProperties}>
            {groups.slice(0, limit).map(g => (
              <li key={g[0].id}>
                {g.length === 1 ? <CardTile c={g[0]} f={f} onOpen={openCard} /> : <ArtGroupTile cards={g} f={f} onOpen={openCard} />}
              </li>
            ))}
          </ul>
        )}
        {limit < groups.length && <div ref={more} className="more"><button className="link" onClick={() => setLimit(n => n + BATCH)}>Show more cards ({groups.length - limit} left)</button></div>}
        <footer className="foot">
          <nav className="foot-links"><a href={ROOT + 'one-piece-card-population/'}>One Piece card population</a><a href={ROOT + 'one-piece-psa-population/'}>PSA population</a><a href={ROOT + 'browse/'}>Browse by set, character or artist</a><a href={ROOT + 'guides/how-rare-are-one-piece-prize-cards/'}>How rare are prize cards?</a><a href={ROOT + 'about/'}>About OPGrails</a><a href={INSTAGRAM} rel="me noopener" target="_blank">Instagram @op_grails</a></nav>
          Card names and images belong to their rights holders; images load from the official site. <button className="link" onClick={() => setShowInfo(true)} data-umami-event="Info panel" data-umami-event-from="footer">How the counts work</button>
        </footer>
        </div>
        <FactsPanel onPick={openCard} />
      </main>
      )}
      {showInfo && <InfoPanel onClose={() => setShowInfo(false)} onPick={openCard} />}
      {showChars && <CharacterIndex cards={pool} onClose={() => setShowChars(false)} onPick={name => { setF(prev => ({ ...prev, character: name, sort: 'rarest' })); setShowChars(false); setShowFilters(false) }} />}
      {open && <Detail key={open.id} card={open} onClose={closeCard} onPick={openCard} />}
      {lists.removed && (
        <div className="toast" role="status">
          <span>Removed {cardLabel(lists.removed.id)} from your {lists.removed.kind === 'collection' ? 'collection' : 'wishlist'}</span>
          <button onClick={lists.undo}>Undo</button>
        </div>
      )}
    </ListsContext.Provider>
  )
}
