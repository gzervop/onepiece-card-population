// Collector titles for the share picture, like "Top 8 Legend" or "Manga Collector".
// Each title scores how well it describes a collection: how many of its cards earn it, times
// how hard those cards are to get. The best match is the default; the dice rolls among the good fits.

import type { Variant } from '../data/types'

export interface TitleCard { name: string; variant: Variant; copies: number }

/** A score above 0 means the title fits; higher fits better. */
interface Rule { title: string | ((c: TitleCard[]) => string); score: (c: TitleCard[]) => number }

const count = (c: TitleCard[], ...v: Variant[]) => c.filter(x => v.includes(x.variant)).length
/** Cards of these kinds, times how prized they are. */
const kinds = (weight: number, ...v: Variant[]) => (c: TitleCard[]) => count(c, ...v) * weight
const TOP = /^Top \d+ alt art$/
const STRAW_HATS = /\b(Luffy|Zoro|Nami|Usopp|Sanji|Chopper|Robin|Franky|Brook|Jinbe)\b/

/** The character with the most cards, and how many, when at least three. */
function favourite(c: TitleCard[]): [string, number] | null {
  const n = new Map<string, number>()
  for (const x of c) n.set(x.name, (n.get(x.name) ?? 0) + 1)
  const top = [...n].sort((a, b) => b[1] - a[1])[0]
  // Titles stay short: "Monkey.D.Luffy" becomes "Luffy".
  return top && top[1] >= 3 ? [top[0].split(/[.\s]/).filter(Boolean).pop() ?? top[0], top[1]] : null
}
/** Scores a one-character collection: at least three cards and 30% of the list. */
const devotion = (c: TitleCard[]) => { const f = favourite(c); return f && f[1] / c.length >= 0.3 ? f[1] * 9 : 0 }

const COLLECTION: Rule[] = [
  // What the collection is made of
  { title: 'Trophy Holder', score: kinds(14, 'Trophy') },
  { title: "Champion's Vault", score: kinds(12, 'Champion') },
  { title: 'Serial Hunter', score: kinds(11, 'Serial number') },
  { title: 'Finalist Fanatic', score: kinds(9, 'Finalist') },
  { title: 'Top 8 Hunter', score: c => count(c, 'Top 8 alt art') >= 3 ? count(c, 'Top 8 alt art') * 9 : 0 },
  { title: 'Top 8 Legend', score: kinds(8, 'Top 8 alt art') },
  { title: 'Manga Collector', score: kinds(8, 'Manga rare') },
  { title: 'Gold Rush Collector', score: kinds(7, 'Gold SP') },
  { title: 'SP Specialist', score: kinds(6, 'SP', 'Gold SP', 'Silver SP', 'SSP') },
  { title: 'Uncut Connoisseur', score: kinds(6, 'Uncut sheet') },
  { title: 'Top Cut Veteran', score: c => new Set(c.filter(x => TOP.test(x.variant)).map(x => x.variant)).size >= 2 ? c.filter(x => TOP.test(x.variant)).length * 5 : 0 },
  { title: 'Top 16 Contender', score: kinds(5, 'Top 16 alt art') },
  { title: 'Crew Captain', score: kinds(5, 'Crew parallel') },
  { title: 'Jumbo Enthusiast', score: kinds(4, 'Jumbo card') },
  { title: 'Alt Art Admiral', score: kinds(3, 'Alt art', 'Other alt art', 'Top 32 alt art', 'Top 64 alt art') },
  { title: 'Promo Pirate', score: kinds(3, 'Promo', 'Winner promo') },
  { title: 'Low Pop Royalty', score: c => c.filter(x => x.copies <= 50).length * 7 },
  { title: 'One in a Hundred', score: c => c.filter(x => x.copies <= 100).length * 4 },
  { title: 'Silver SP Seeker', score: kinds(6, 'Silver SP') },
  { title: 'SSP Royalty', score: kinds(9, 'SSP') },
  { title: 'Top 32 Survivor', score: kinds(4, 'Top 32 alt art') },
  { title: 'Top 64 Grinder', score: kinds(3, 'Top 64 alt art') },
  { title: 'Trophy Case Curator', score: c => count(c, 'Trophy') >= 2 ? count(c, 'Trophy') * 15 : 0 },
  { title: 'Podium Regular', score: c => count(c, 'Champion') && count(c, 'Finalist') ? count(c, 'Champion', 'Finalist') * 10 : 0 },
  { title: 'Numbered Elite', score: kinds(10, 'Serial number') },
  { title: 'Panel Perfectionist', score: kinds(7, 'Manga rare') },
  { title: 'Parallel Pirate', score: kinds(4, 'Crew parallel') },
  { title: 'Big Card Energy', score: kinds(4, 'Jumbo card') },
  { title: "Winner's Circle", score: kinds(5, 'Winner promo') },
  { title: 'Pop Under Ten', score: c => c.filter(x => x.copies <= 10).length * 9 },
  { title: 'Ultra Rare Hunter', score: c => c.filter(x => x.copies <= 25).length * 8 },
  { title: 'Rarity Connoisseur', score: c => c.filter(x => x.copies <= 200).length * 2 },
  // Its characters
  { title: c => `${favourite(c)?.[0]} Devotee`, score: devotion },
  { title: c => `${favourite(c)?.[0]} Fan Club`, score: c => devotion(c) * 0.9 },
  { title: 'Straw Hat Loyalist', score: c => { const n = c.filter(x => STRAW_HATS.test(x.name)).length; return n >= 2 ? n * 4 : 0 } },
  { title: 'Crew of Many Faces', score: c => { const n = new Set(c.map(x => x.name)).size; return n >= 10 ? n : 0 } },
  // Its size
  { title: 'Pirate King Hoard', score: c => c.length >= 100 ? 60 : 0 },
  { title: 'Yonko Collector', score: c => c.length >= 50 ? 40 : 0 },
  { title: 'Fleet Admiral', score: c => c.length >= 30 ? 30 : 0 },
  { title: 'Warlord of the Sea', score: c => c.length >= 20 ? 20 : 0 },
  { title: 'Rising Supernova', score: c => c.length >= 5 && c.length < 20 ? 2 : 0 },
  { title: 'Rookie Pirate', score: c => c.length < 5 ? 2 : 0 },
  // Fit anyone, when nothing else does
  { title: 'Grand Line Collector', score: () => 1 },
  { title: 'Treasure Hunter', score: () => 1 },
  { title: 'New World Navigator', score: () => 1 },
  { title: 'Keeper of Grails', score: () => 1 },
  { title: 'Straw Hat Archivist', score: () => 1 },
  { title: 'Sea of Grails', score: () => 1 },
  { title: 'Will of D. Collector', score: () => 1 },
]

const WISHLIST: Rule[] = [
  { title: 'Serial Seeker', score: kinds(10, 'Serial number') },
  { title: 'Top 8 Dreamer', score: kinds(8, 'Top 8 alt art') },
  { title: 'Manga Chaser', score: kinds(8, 'Manga rare') },
  { title: 'Low Pop Chaser', score: c => c.filter(x => x.copies <= 50).length * 6 },
  { title: c => `Seeking ${favourite(c)?.[0]}`, score: devotion },
  { title: 'Grail Hunter', score: () => 1 },
  { title: 'On the Hunt', score: () => 1 },
  { title: 'Treasure Seeker', score: () => 1 },
  { title: 'Chasing One Piece', score: () => 1 },
  { title: 'Dreamer of the Grand Line', score: () => 1 },
]

/** Every title this list has earned, best match first. */
export function titlesFor(cards: TitleCard[], kind: 'collection' | 'wishlist'): string[] {
  const rules = kind === 'collection' ? COLLECTION : WISHLIST
  const scored = rules.map((r, i) => ({ t: typeof r.title === 'string' ? r.title : r.title(cards), s: r.score(cards), i }))
    .filter(x => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
  return [...new Set(scored.map(x => x.t))]
}

/** Another earned title, for the dice: from the better-fitting half (at least five) when there is a choice. */
export function randomTitle(titles: string[], not?: string): string {
  const fitting = titles.filter(t => t !== not)
  const pool = fitting.slice(0, Math.max(5, Math.ceil(fitting.length / 2)))
  return pool[Math.floor(Math.random() * pool.length)] ?? titles[0] ?? ''
}
