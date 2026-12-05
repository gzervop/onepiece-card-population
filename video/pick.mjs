// Picks the card for a given day and writes its on-screen text and caption.
// Reads the same data as the site (src/data), so a video never says more than the site does.
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const load = p => import(pathToFileURL(resolve(root, p)).href)
const { buildCards } = await load('src/lib/population.ts')
const { facts } = await load('src/data/facts.ts')
const { SITE_URL, cardPath } = await load('src/lib/seo.ts')

/** The first day of the rotation. Day N after it shows card N of the shuffled list. */
export const START = '2026-12-06'

const n = x => x.toLocaleString('en-US')
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5)

// Small seeded shuffle, so the order is the same on every run but cards of one kind don't bunch up.
function shuffle(list, seed) {
  const a = [...list]
  let s = seed >>> 0
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32)
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

/** True when every event behind the card is over, so its count won't grow after the video is posted. */
const finished = (c, date) => c.obtain.every(o => o.event.locations.every(l => l.date <= date) && (!o.event.storeEventPeriod || o.event.storeEventPeriod.to <= date))

/**
 * Cards a video can be made for: an image, a final exact count of at most 1,000 copies (or a checked fact).
 * The order takes one card from each kind in turn (trophy, champion, alt art, serial...) so the days vary.
 */
export function pool(date) {
  const cards = buildCards(date)
  const withFact = new Set(facts.filter(f => f.cardId).map(f => f.cardId))
  const ok = cards.filter(c => c.imageUrl && c.population && (withFact.has(c.id) || (!c.partial && c.population <= 1000 && finished(c, date))))
  // Sorted by id first so adding a card to the data only moves a few cards, not the whole order.
  ok.sort((a, b) => a.id.localeCompare(b.id))
  const groups = new Map()
  for (const c of ok) { const k = c.variant.replace(/^Top \d+ /, ''); groups.set(k, [...(groups.get(k) ?? []), c]) }
  const queues = shuffle([...groups.keys()].sort(), 7).map((k, i) => shuffle(groups.get(k), 20261206 + i))
  const list = []
  while (queues.some(q => q.length)) for (const q of queues) if (q.length) list.push(q.shift())
  return { cards, list }
}

/** The card for a day (ISO date). */
export function pickCard(date) {
  const { list } = pool(date)
  const i = ((days(START, date) % list.length) + list.length) % list.length
  return list[i]
}

/** Where the copies came from, biggest source first: "Top 8 · Treasure Cup August 2026". */
function sources(c) {
  return c.obtain.filter(o => o.copies).sort((a, b) => b.copies - a.copies)
}

const plural = (x, one, many) => (x === 1 ? one : many)

/** The text shown in the video and posted with it. */
export function videoText(c) {
  const pop = c.population
  const atLeast = c.partial
  const src = sources(c)
  const events = src.reduce((s, o) => s + o.eventCount, 0)
  const main = src[0]

  // The hook: the first words on screen, read in under two seconds.
  let hook
  if (c.printRun) hook = { top: 'Numbered out of only', big: n(c.printRun), bottom: 'copies' }
  else if (pop === 1) hook = { top: 'Only', big: '1', bottom: 'copy ever given out' }
  else hook = { top: atLeast ? 'At least' : 'Only', big: n(pop), bottom: 'copies given out' }

  // The fact: a checked fact from the site when there is one, otherwise built from the count.
  const curated = facts.find(f => f.cardId === c.id)
  let fact
  if (curated) fact = curated.text
  else if (c.printRun) fact = `Each copy carries its own serial number out of ${n(c.printRun)}. So far ${n(pop)} have been handed out.`
  else if (src.length === 1 && main.eventCount === 1) fact = `Given only to the ${tierName(main)} of ${main.event.name}, a one-off event: ${n(pop)} ${plural(pop, 'copy', 'copies')} and no other way to get it.`
  else if (src.length === 1) fact = `Given only to the ${tierName(main)} of ${main.event.name}: ${main.perEvent} ${plural(main.perEvent, 'copy', 'copies')} at each of ${main.eventCount} events.`
  else fact = `Handed out at ${events} events, mostly to the ${tierName(main)} of ${main.event.name}.`

  const url = SITE_URL + cardPath(c)
  const short = url.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const title = /sheet|jumbo|\[/i.test(c.name) ? c.name : `${c.name} ${c.cardNumber}`
  const tag = c.name.replace(/[^A-Za-z]/g, '').toLowerCase()
  const hookLine = c.printRun
    ? `The ${title} serial card is numbered out of only ${n(c.printRun)} 🔢`
    : pop === 1
      ? `Only ONE copy of the ${title}${/sheet|jumbo/i.test(c.name) ? '' : ` ${c.variant.toLowerCase()} card`} was ever given out 🏆`
      : `${atLeast ? 'At least' : 'Only'} ${n(pop)} copies of the ${title}${/sheet|jumbo/i.test(c.name) ? '' : ` ${c.variant.toLowerCase()} card`} were ever given out 🏴‍☠️`
  const caption = [
    hookLine,
    '',
    fact,
    '',
    `Population of every One Piece prize card: link in bio 👉 opgrails.com`,
    '',
    ['#onepiececardgame', '#onepiecetcg', '#optcg', '#onepiece', '#tcg', '#cardcollector', '#pullrate', c.category === 'Character' && tag.length > 2 ? `#${tag}` : ''].filter(Boolean).join(' '),
  ].join('\n')

  return {
    id: c.id, name: c.name, cardNumber: c.cardNumber, variant: c.variant,
    imageUrl: c.imageUrl, population: pop, atLeast, printRun: c.printRun ?? null,
    hook, fact, factSource: curated?.source?.label ?? 'Official event pages',
    given: main ? `${tierName(main)} · ${main.event.name}` : '',
    events, url, short, caption,
  }
}

function tierName(o) {
  const l = o.tier.label
  if (/^Champion$/i.test(l)) return 'Champion'
  if (/^\d+(st|nd|rd|th) Place$/i.test(l)) return `${l.toLowerCase().replace(' place', '')} place finisher`
  return l.replace(/\s*\(.*\)$/, '')
}

/** Text and numbers for the intro video that explains the site. */
export async function introText(date = new Date().toISOString().slice(0, 10)) {
  const { events } = await load('src/data/events.ts')
  const cards = buildCards(date)
  const held = events.reduce((s, e) => s + e.locations.filter(l => l.date <= date).length, 0)
  const byId = id => cards.find(c => c.id === id)?.imageUrl
  // Famous cards for the fan of cards: World Final trophies and the rarest serial cards.
  const images = ['ST01-001_serial', 'OP05-119_wf23-1st', 'WF25_1st', 'OP07-109_wf24-1st', 'OP12-020_serial'].map(byId).filter(Boolean)
  const caption = [
    'What is OPGrails? 🏴‍☠️',
    '',
    `A free site that counts how many copies of every One Piece prize card were given out: ${n(cards.length)} cards from ${n(held)} official events, from Treasure Cups to the World Finals.`,
    '',
    'Follow for a new card fact every day. Search your cards: link in bio 👉 opgrails.com',
    '',
    '#onepiececardgame #onepiecetcg #optcg #onepiece #tcg #cardcollector #pullrate',
  ].join('\n')
  return { cards: cards.length, events: held, images, caption }
}
