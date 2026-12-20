// Collector titles for the share picture, like "Top 8 Legend" or "Manga Collector".
// Each title says when it fits, so a collection only gets titles it has earned; one is picked
// at random and the collector can roll another or choose from the list.

import type { Variant } from '../data/types'

export interface TitleCard { name: string; variant: Variant; copies: number }

interface Rule { title: string | ((c: TitleCard[]) => string); when: (c: TitleCard[]) => boolean }

const has = (...v: Variant[]) => (c: TitleCard[]) => c.some(x => v.includes(x.variant))
const count = (c: TitleCard[], ...v: Variant[]) => c.filter(x => v.includes(x.variant)).length
const always = () => true

/** The character with the most cards, when there are at least three of them. */
function favourite(c: TitleCard[]): string | null {
  const n = new Map<string, number>()
  for (const x of c) n.set(x.name, (n.get(x.name) ?? 0) + 1)
  const top = [...n].sort((a, b) => b[1] - a[1])[0]
  // Titles stay short: "Monkey.D.Luffy" becomes "Luffy".
  return top && top[1] >= 3 ? top[0].split(/[.\s]/).filter(Boolean).pop() ?? null : null
}

const COLLECTION: Rule[] = [
  // Earned by what's in the collection
  { title: 'Top 8 Legend', when: has('Top 8 alt art') },
  { title: 'Top 8 Hunter', when: c => count(c, 'Top 8 alt art') >= 3 },
  { title: 'Top 16 Contender', when: has('Top 16 alt art') },
  { title: 'Top Cut Veteran', when: c => new Set(c.filter(x => /^Top \d+/.test(x.variant)).map(x => x.variant)).size >= 2 },
  { title: 'Manga Collector', when: has('Manga rare') },
  { title: 'Serial Hunter', when: has('Serial number') },
  { title: "Champion's Vault", when: has('Champion') },
  { title: 'Finalist Fanatic', when: has('Finalist') },
  { title: 'Trophy Holder', when: has('Trophy') },
  { title: 'SP Specialist', when: has('Gold SP', 'Silver SP', 'SSP') },
  { title: 'Gold Rush Collector', when: has('Gold SP') },
  { title: 'Crew Captain', when: has('Crew parallel') },
  { title: 'Uncut Connoisseur', when: has('Uncut sheet') },
  { title: 'Jumbo Enthusiast', when: has('Jumbo card') },
  { title: 'Promo Pirate', when: has('Promo', 'Winner promo') },
  { title: 'Alt Art Admiral', when: has('Alt art', 'Other alt art') },
  { title: 'Low Pop Royalty', when: c => c.some(x => x.copies <= 50) },
  { title: 'One in a Hundred', when: c => c.some(x => x.copies <= 100) },
  { title: c => `${favourite(c)} Devotee`, when: c => !!favourite(c) },
  // Earned by size
  { title: 'Rookie Pirate', when: c => c.length < 5 },
  { title: 'Rising Supernova', when: c => c.length >= 5 && c.length < 20 },
  { title: 'Warlord of the Sea', when: c => c.length >= 20 },
  { title: 'Yonko Collector', when: c => c.length >= 50 },
  { title: 'Pirate King Hoard', when: c => c.length >= 100 },
  // Fit anyone
  { title: 'Grand Line Collector', when: always },
  { title: 'Treasure Hunter', when: always },
  { title: 'New World Navigator', when: always },
  { title: 'Keeper of Grails', when: always },
  { title: 'Straw Hat Archivist', when: always },
]

const WISHLIST: Rule[] = [
  { title: 'Grail Hunter', when: always },
  { title: 'On the Hunt', when: always },
  { title: 'Treasure Seeker', when: always },
  { title: 'Chasing One Piece', when: always },
  { title: 'Dreamer of the Grand Line', when: always },
  { title: 'Top 8 Dreamer', when: has('Top 8 alt art') },
  { title: 'Manga Chaser', when: has('Manga rare') },
  { title: 'Serial Seeker', when: has('Serial number') },
  { title: 'Low Pop Chaser', when: c => c.some(x => x.copies <= 50) },
  { title: c => `Seeking ${favourite(c)}`, when: c => !!favourite(c) },
]

/** Every title this list has earned, most specific first. */
export function titlesFor(cards: TitleCard[], kind: 'collection' | 'wishlist'): string[] {
  const rules = kind === 'collection' ? COLLECTION : WISHLIST
  const out = rules.filter(r => r.when(cards)).map(r => typeof r.title === 'string' ? r.title : r.title(cards))
  return [...new Set(out)]
}

/** A random earned title, leaning towards the ones the collection did something to earn. */
export function randomTitle(titles: string[], not?: string): string {
  const pool = titles.length > 1 ? titles.filter(t => t !== not) : titles
  if (!pool.length) return ''
  // The earned titles come first in the list; give the first half twice the chance.
  const weighted = pool.flatMap((t, i) => i < pool.length / 2 ? [t, t] : [t])
  return weighted[Math.floor(Math.random() * weighted.length)]
}
