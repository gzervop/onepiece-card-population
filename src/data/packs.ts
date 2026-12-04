// Random packs given at the Championship Finals (event, celebration, top player packs).
// The cards in a pack are random, so each card's population is an expected value:
// every card in the pack is assumed to have the same chance.
//   copies of one card = players in the tier x packs x cards per pack / cards in the pack x events
// Tiers stack, as on the official pages. Tiers that depend on attendance (participation,
// Top 256, Top 512) are worked out for 256 / 512 / 1,024 players (low / mid / high),
// because attendance isn't published.
import { PACK_DATA } from './pack-data.ts'
import type { Category, Color, EventSeries, Printing, PrizeTier } from './types'

const VARIANT: Record<string, Printing['variant']> = { EP: 'Promo', CP: 'Promo', TP: 'Promo', EF: 'Finalist', TF: 'Finalist', TW: 'Champion' }
const kindOf = (code: string) => code.replace(/^CS\d\d/, '').replace(/[ab2]$/, '')
const pid = (num: string, code: string) => `${num}_${code}`

export const packPrintings: Printing[] = PACK_DATA.flatMap(p => p.cards.map(([num, name, cat, color, img]) => ({
  id: pid(num, p.code), cardNumber: num, name,
  variant: VARIANT[kindOf(p.code)] ?? 'Promo',
  ...(cat ? { category: cat as Category } : {}),
  ...(color ? { colors: [color as Color] } : {}),
  description: `${p.name} (random pull, ${p.cards.length} cards in the pack)`,
  imageUrl: img,
  ...(p.code === 'CS25EF' && (num === 'P-079' || num === 'P-083')
    ? { imageNote: 'Not pictured on the official page (the pack art says 8 types, the page shows 6). This image is the regular CS 25-26 Event Pack version.' }
    : {}),
})))

const ATT = { low: 256, mid: 512, high: 1024 }
/** Players in a tier for a given attendance. 'all' = participation; 'Top N' needs N players (or 2N when the page says so). */
type Who = 'all' | number | { top: number; min: number }
const players = (who: Who, att: number) =>
  who === 'all' ? att : typeof who === 'number' ? Math.min(who, att) : att >= who.min ? who.top : 0

type Row = [label: string, who: Who, packs: Partial<Record<string, number>>]
const top = (n: number, min = n): Who => (n <= 128 ? n : { top: n, min })

function packTiers(rows: Row[], codes: Record<string, string>): PrizeTier[] {
  const out: PrizeTier[] = []
  for (const [label, who, packs] of rows) {
    for (const [k, count] of Object.entries(packs)) {
      const code = codes[k]
      if (!code || !count) continue
      const pack = PACK_DATA.find(p => p.code === code)!
      const lo = players(who, ATT.low), mid = players(who, ATT.mid), hi = players(who, ATT.high)
      if (hi === 0) continue
      const per = (count * pack.per) / pack.cards.length
      out.push({
        label: `${label}: ${pack.name.replace(/^(Championship \d{4}|CS \d\d-\d\d) /, '')} ×${count}`,
        playersPerEvent: mid,
        items: pack.cards.map(c => ({ printingId: pid(c[0], code), copiesPerPlayer: per })),
        random: { pack: pack.name, packs: count, perPack: pack.per, types: pack.cards.length, playersLow: lo, playersHigh: hi },
      })
    }
  }
  return out
}

const R2023: Row[] = [
  ['Participation', 'all', { EP: 1, CP: 2 }],
  ['Top 512', top(512), { EP: 2, CP: 4 }],
  ['Top 256', top(256), { EP: 2, CP: 4 }],
  ['Top 128', 128, { EP: 3, CP: 4 }],
  ['Top 64', 64, { EP: 3, CP: 4, TP: 1 }],
  ['Top 32', 32, { CP: 4, EF: 1, TP: 2 }],
  ['Top 16', 16, { EF: 1, TF: 2 }],
  ['Top 8', 8, { EF: 2, TF: 2 }],
  ['2nd-4th Place', 3, { EF: 2, TF: 2 }],
  ['Champion', 1, { EF: 2, TW: 2 }],
]
const R2024: Row[] = [
  ['Participation', 'all', { EP: 2 }],
  ['Top 512', top(512, 1024), { EP: 2, CP: 4 }],
  ['Top 256', top(256, 512), { EP: 2, CP: 2 }],
  ['Top 128', 128, { EP: 3, CP: 4 }],
  ['Top 64', 64, { EP: 3, CP: 4, TP: 1 }],
  ['Top 32', 32, { CP: 4, TP: 2, EF: 1 }],
  ['Top 16', 16, { EF: 1 }],
  ['Top 8', 8, { EF: 2 }],
  ['Top 4', 4, { EF: 2 }],
]
const R2526: Row[] = [
  ['Participation', 'all', { EP: 2 }],
  ['Top 512', top(512), { EP: 2, CP: 1 }],
  ['Top 256', top(256), { EP: 2, CP: 1 }],
  ['Top 128', 128, { EP: 3, CP: 2 }],
  ['Top 64', 64, { EP: 3, CP: 2, TP: 1 }],
  ['Top 32', 32, { CP: 2, TP: 2, EF: 2 }],
  ['Top 16', 16, { EF: 2 }],
  ['Top 8', 8, { EF: 2 }],
  ['Top 4', 4, { EF: 2 }],
]
const R2627: Row[] = [
  ['Participation', 'all', { EP: 2 }],
  ['Top 512', top(512, 1024), { EP: 1, CP: 1 }],
  ['Top 256', top(256, 512), { EP: 1, CP: 1 }],
  ['Top 128', 128, { EP: 3, CP: 2 }],
  ['Top 64', 64, { EP: 4, CP: 3, TP: 2 }],
  ['Top 32', 32, { CP: 3, TP: 2, EF: 2 }],
  ['Top 16', 16, { EF: 2 }],
  ['Top 8', 8, { EF: 2 }],
  ['Top 4', 4, { EF: 2, EP: 5 }],
]

const NOTE = 'The cards are random, so each card is an expected count: every card in the pack is assumed to have the same chance. Attendance isn’t published, so participation, Top 256 and Top 512 are worked out for 512 players (range 256 to 1,024). Tiers stack. Packs given on side-event prize walls are not included.'

/** Random-pack events, built from the Finals they were given at (same locations). */
export function packEvents(finals: EventSeries[]): EventSeries[] {
  const base = (id: string) => finals.find(e => e.id === id)!
  const mk = (id: string, baseId: string, name: string, rows: Row[], codes: Record<string, string>, extra: string[] = []): EventSeries => {
    const b = base(baseId)
    return { id, name, kind: 'Random pack', url: b.url, collectedOn: '2026-12-04', locations: b.locations, prizeTiers: packTiers(rows, codes), notes: [NOTE, ...extra] }
  }
  return [
    mk('packs-2023', 'finals-2023', 'Championship 2023 Finals random packs', R2023,
      { EP: 'CS23EP', CP: 'CS23CP', TP: 'CS23TP', EF: 'CS23EF', TF: 'CS23TF', TW: 'CS23TW' },
      ['The Celebration Pack has 17 card types, including a DON!! card.']),
    mk('packs-2024-a', 'finals-2024-a', 'Championship 2024 Finals (Sept – Oct) random packs', R2024,
      { EP: 'CS24EP', CP: 'CS24CP', TP: 'CS24TPa', EF: 'CS24EF' },
      ['The serial Monkey.D.Luffy (OP07-109) in the Event Pack is left out of the equal odds; its print run is tracked on its own card.']),
    mk('packs-2024-b', 'finals-2024-b', 'Championship 2024 Finals (Dec – Jan) random packs', R2024,
      { EP: 'CS24EP', CP: 'CS24CP', TP: 'CS24TPb', EF: 'CS24EF' },
      ['The serial Monkey.D.Luffy (OP07-109) in the Event Pack is left out of the equal odds; its print run is tracked on its own card.']),
    mk('packs-s1-25-26', 'finals-s1-25-26', 'Championship 25-26 Finals Season 1 random packs', R2526,
      { EP: 'CS25EP', CP: 'CS25CP', TP: 'CS25TP', EF: 'CS25EF' }),
    mk('packs-s2-25-26', 'finals-s2-25-26', 'Championship 25-26 Finals Season 2 random packs', R2526,
      { EP: 'CS25EP', CP: 'CS25CP', TP: 'CS25TP2', EF: 'CS25EF' },
      ['Las Vegas gave a slightly different mix (more Event Packs, and 4 Finalist Ver. packs for the Top 8); the standard line-up is used for every venue.']),
    mk('packs-s1-26-27', 'finals-s1-26-27', 'Championship 26-27 Finals Season 1 random packs', R2627,
      { EP: 'CS26EP', CP: 'CS26CP', TP: 'CS26TP', EF: 'CS26EF' },
      ['The page doesn’t say how many cards are in each pack; 2 per Event, Celebration and Finalist Ver. pack and 1 per Top Player Pack are assumed, as in 25-26. The serial Nami in the Celebration Pack is left out of the equal odds; its print run is tracked on its own card.']),
    mk('packs-s2-26-27', 'finals-s2-26-27', 'Championship 26-27 Finals Season 2 random packs', R2627,
      { EP: 'CS26EP', CP: 'CS26CP', EF: 'CS26EF' },
      ['Upcoming. Top Player Pack Vol.2 has no card list yet, so it is left out. Cards per pack are assumed as in 25-26. The serial Nami in the Celebration Pack is left out of the equal odds.']),
  ]
}
