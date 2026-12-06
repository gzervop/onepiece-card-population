// Groups of cards that get their own landing page (by set, character and artist), shared by the
// build step that writes the pages (scripts/site-pages.ts) and the app, which links to them.
// Only groups with at least MIN cards get a page, so no page is a single card on its own.
import type { CardView } from './population'
import { slugify } from './slugs.ts'

export type HubKind = 'set' | 'character' | 'artist'
export interface Hub { kind: HubKind; key: string; name: string; path: string; cards: CardView[] }

const MIN = 2

/** Set code from the card number: "OP05-119" -> "OP05", "P-161" -> "P". Null for uncut sheets, trophies etc. */
export function setCode(cardNumber: string): string | null {
  const m = cardNumber.match(/^(OP|ST|EB|PRB)(\d+)-\d/)
  if (m) return `${m[1]}${m[2]}`
  return /^P-\d/.test(cardNumber) ? 'P' : null
}

/** Character name, left out for things that aren't a character card (uncut sheets, trophies, DON!!). */
const characterOf = (c: CardView) => (c.category && c.category !== 'Character' && c.category !== 'Leader') || c.variant === 'Uncut sheet' || /^(DON!!|Flame-Flame Fruit Coliseum)/.test(c.name) ? null : c.name

const KEY: Record<HubKind, (c: CardView) => string | null | undefined> = {
  set: c => setCode(c.cardNumber),
  character: characterOf,
  artist: c => c.artist,
}

export const hubPath = (kind: HubKind, key: string) => `${kind}/${slugify(key)}/`

export function buildHubs(cards: CardView[]): Hub[] {
  const out: Hub[] = []
  for (const kind of ['set', 'character', 'artist'] as HubKind[]) {
    const by = new Map<string, CardView[]>()
    for (const c of cards) { const k = KEY[kind](c); if (k) by.set(k, [...(by.get(k) ?? []), c]) }
    for (const [key, list] of by) {
      if (list.length < MIN) continue
      out.push({ kind, key, name: kind === 'set' && key === 'P' ? 'P (promo)' : key, path: hubPath(kind, key), cards: list })
    }
  }
  return out
}

/** The landing pages a card belongs to, in the order set, character, artist. */
export function hubsForCard(c: CardView, hubs: Hub[]): Hub[] {
  return hubs.filter(h => KEY[h.kind](c) === h.key)
}
