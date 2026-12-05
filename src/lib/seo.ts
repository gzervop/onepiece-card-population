// Text for each card page (title, description), shared by the app and the build step
// that writes one HTML page per card (scripts/card-pages.ts).
import type { CardView } from './population'
import { cardSlug } from './slugs.ts'

export const SITE_URL = 'https://opgrails.com/'
export const SITE_TITLE = 'OPGrails · One Piece TCG prize card population and print counts'

export const cardPath = (c: CardView) => `card/${cardSlug(c)}/`

/** "1,234 copies", "at least 1,234 copies", "about 1,234 copies" or null when nothing is counted. */
export function populationPhrase(c: CardView): string | null {
  if (c.population !== null) {
    const n = c.population.toLocaleString('en-US')
    const unit = c.population === 1 ? 'copy' : 'copies'
    return c.partial ? `at least ${n} ${unit}` : `${n} ${unit}`
  }
  if (c.estimate) return `about ${c.estimate.mid.toLocaleString('en-US')} copies (estimate)`
  return null
}

export const cardHeading = (c: CardView) => `${c.name} ${c.cardNumber} ${c.variant}`

/**
 * A name for each card that tells it apart from every other card: the heading, plus what it was
 * given for when another card has the same heading (e.g. the 1st, 2nd and 3rd place trophies).
 */
export function cardLabels(cards: CardView[]): Map<string, string> {
  const count = new Map<string, number>()
  for (const c of cards) count.set(cardHeading(c), (count.get(cardHeading(c)) ?? 0) + 1)
  return new Map(cards.map(c => {
    const h = cardHeading(c)
    const what = c.description ?? c.obtain[0]?.event.name
    return [c.id, count.get(h)! > 1 && what ? `${h} (${what})` : h]
  }))
}

export const cardTitle = (label: string) => `${label} · Population | OPGrails`

export function cardDescription(c: CardView): string {
  const pop = populationPhrase(c)
  const events = [...new Set([...c.obtain.map(o => o.event.name), ...(c.otherSources ?? []).map(o => o.label)])]
  const from = events.length ? ` Given at ${events.slice(0, 2).join('; ')}${events.length > 2 ? ` and ${events.length - 2} more` : ''}.` : ''
  const head = pop
    ? `${c.name} (${c.cardNumber}, ${c.variant}): ${pop} given out.`
    : `${c.name} (${c.cardNumber}, ${c.variant}): how many copies were given out.`
  return `${head}${from} One Piece Card Game prize card population, counted from the official event pages.`
}
