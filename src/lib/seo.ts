// Text for each card page (title, description), shared by the app and the build step
// that writes one HTML page per card (scripts/card-pages.ts).
import type { CardView } from './population'
// Type only: video/pick.mjs loads this file in plain Node, which can't load psa.ts (JSON import).
import type { GradedPop } from './psa.ts'
import { cardSlug } from './slugs.ts'

export const SITE_URL = 'https://opgrails.com/'
export const SITE_TITLE = 'One Piece Card Population, Print Runs & PSA Pop | OPGrails'

export const cardPath = (c: CardView) => `card/${cardSlug(c)}/`

/** "1,234 copies", "at least 1,234 copies", "about 1,234 copies" or null when nothing is counted. */
export function populationPhrase(c: CardView): string | null {
  if (c.population !== null) {
    const n = c.population.toLocaleString('en-US')
    const unit = c.population === 1 ? 'copy' : 'copies'
    return c.partial ? `at least ${n} ${unit}` : `${n} ${unit}`
  }
  if (c.estimate) return `about ${c.estimate.mid.toLocaleString('en-US')} ${c.estimate.mid === 1 ? 'copy' : 'copies'} (estimate)`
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

/** Page title for a card; names PSA pop only when a graded count is known for it. */
export const cardTitle = (label: string, graded = false) => `${label} · Population${graded ? ' & PSA Pop' : ''} | OPGrails`

/** "PSA graded 802 (667 PSA 10)", or null when no graded count is known. */
export function gradedPhrase(g: GradedPop): string {
  const ten = g.grades['10']
  return `${g.grader} graded ${g.total.toLocaleString('en-US')}${ten !== undefined ? ` (${ten.toLocaleString('en-US')} ${g.grader} 10)` : ''}`
}

/** g: the card's first graded population (gradedFor(c.id)[0]), when known. */
export function cardDescription(c: CardView, g?: GradedPop): string {
  const pop = populationPhrase(c)
  const events = [...new Set([...c.obtain.map(o => o.event.name), ...(c.otherSources ?? []).map(o => o.label)])]
  const from = events.length ? ` Given at ${events.slice(0, 2).join('; ')}${events.length > 2 ? ` and ${events.length - 2} more` : ''}.` : ''
  if (c.boosterEstimate) return `${c.name} (${c.cardNumber}, ${c.variant}): ${pop} in existence, pulled from ${c.boosterEstimate.set} booster packs.${g ? ` ${gradedPhrase(g)}.` : ''} Estimated from the PSA population; Bandai doesn't publish print runs.`
  const head = pop
    ? `${c.name} (${c.cardNumber}, ${c.variant}): ${pop} given out.`
    : `${c.name} (${c.cardNumber}, ${c.variant}): how many copies were given out.`
  const graded = g ? ` ${gradedPhrase(g)}.` : ''
  return `${head}${from}${graded} One Piece card population, counted from the official event pages.`
}
