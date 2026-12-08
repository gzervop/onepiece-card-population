import { events } from '../data/events.ts'
import { printings } from '../data/printings.ts'
import type { EventLocation, EventSeries, Printing, PrizeTier, Region } from '../data/types'

export interface ObtainLine {
  event: EventSeries
  tier: PrizeTier
  copiesPerPlayer: number
  /** Events counted (locations with the standard prize line-up). */
  eventCount: number
  regions: Region[]
  /** The counted locations (one per event day). */
  locations: EventLocation[]
  /** Copies per event: players in the tier x copies each; null if unknown. */
  perEvent: number | null
  /** Events in eventCount that were added manually (not on the official page). */
  manualCount: number
  /** null when the official site doesn't give enough to count. */
  copies: number | null
  /** Estimated copies when the event count is an estimate. */
  est: { mid: number; low: number; high: number } | null
  /** Estimated events behind est (non-random lines), after leaving out upcoming ones. */
  estEvents: number | null
}

export interface CardView extends Printing {
  obtain: ObtainLine[]
  /** Sum of all known lines; null if every line is unknown. */
  population: number | null
  /** True when at least one way to get the card can't be counted. */
  partial: boolean
  /** The calculated total, kept when a hand-set population replaces it. */
  calculated: number | null
  /** Counted copies plus estimated ones; null when nothing is estimated. */
  estimate: { mid: number; low: number; high: number } | null
}

/** Only dates on or before the cutoff count (upcoming events left out); no cutoff keeps everything. */
function linesFor(p: Printing, cutoff?: string): ObtainLine[] {
  const out: ObtainLine[] = []
  for (const event of events) {
    const held = (d: string) => !cutoff || d <= cutoff
    if (cutoff && event.locations.length && !event.locations.some(l => held(l.date))) continue
    if (cutoff && !event.locations.length && event.storeEventPeriod && !held(event.storeEventPeriod.from)) continue
    // Estimated events: scale the estimate by the share of its venue-days already held.
    let estimate = event.estimate
    if (cutoff && estimate?.dates?.length) {
      const share = estimate.dates.filter(held).length / estimate.dates.length
      if (!share) continue
      estimate = { ...estimate, events: estimate.events * share, low: estimate.low * share, high: estimate.high * share }
    }
    const counted = event.locations.filter(l => l.standardPrizes !== false && held(l.date))
    for (const tier of event.prizeTiers) {
      for (const item of tier.items) {
        if (item.printingId !== p.id) continue
        const known = tier.playersPerEvent !== null && counted.length > 0
        out.push({
          event, tier, copiesPerPlayer: item.copiesPerPlayer,
          eventCount: counted.length,
          locations: counted,
          perEvent: tier.playersPerEvent === null ? null : tier.playersPerEvent * item.copiesPerPlayer,
          regions: [...new Set(counted.map(l => l.region))],
          manualCount: counted.filter(l => l.source === 'manual').length,
          copies: known && !tier.random ? tier.playersPerEvent! * item.copiesPerPlayer * counted.length : null,
          est: tier.random && counted.length > 0 && tier.playersPerEvent !== null
            ? { mid: Math.round(tier.playersPerEvent * item.copiesPerPlayer * counted.length), low: Math.round(tier.random.playersLow * item.copiesPerPlayer * counted.length), high: Math.round(tier.random.playersHigh * item.copiesPerPlayer * counted.length) }
            : !known && estimate && tier.playersPerEvent !== null
            ? { mid: Math.round(tier.playersPerEvent * item.copiesPerPlayer * estimate.events), low: Math.round(tier.playersPerEvent * item.copiesPerPlayer * estimate.low), high: Math.round(tier.playersPerEvent * item.copiesPerPlayer * estimate.high) }
            : null,
          estEvents: !known && estimate ? Math.round(estimate.events * 10) / 10 : null,
        })
      }
    }
  }
  return out
}

/** With a cutoff (ISO date), upcoming events are left out and cards not given out yet are dropped. */
export function buildCards(cutoff?: string): CardView[] {
  return printings.filter(p => !cutoff || p.otherSources?.length || p.boosterEstimate || linesFor(p, cutoff).length).map(p => {
    const obtain = linesFor(p, cutoff)
    const known = obtain.filter(o => o.copies !== null)
    const calculated = known.length ? known.reduce((s, o) => s + o.copies!, 0) : null
    // Alt arts are split by the prize tier they were given for (the line that gave the most copies).
    let variant = p.variant
    if (variant === 'Alt art') {
      const main = [...obtain].sort((a, b) => (b.copies ?? -1) - (a.copies ?? -1))[0]
      const t = p.altTier ?? main?.tier.label.match(/^Top (8|16|32|64)\b/)?.[1]
      variant = t ? (`Top ${t} alt art` as Printing['variant']) : 'Other alt art'
    }
    return {
      ...p,
      variant,
      obtain,
      calculated,
      estimate: p.boosterEstimate ? { mid: p.boosterEstimate.mid, low: p.boosterEstimate.low, high: p.boosterEstimate.high }
        : obtain.some(o => o.est) ? obtain.reduce((a, o) => o.est ? { mid: a.mid + o.est.mid, low: a.low + o.est.low, high: a.high + o.est.high } : a, { mid: calculated ?? 0, low: calculated ?? 0, high: calculated ?? 0 }) : null,
      population: p.populationOverride ? p.populationOverride.value : calculated,
      partial: !p.populationOverride && !p.boosterEstimate && (obtain.some(o => o.copies === null) || !!p.otherSources?.length),
    }
  })
}

/** All yyyy-mm months an event ran in (from its locations, or its store period). */
export function eventMonths(e: EventSeries): string[] {
  const out = new Set(e.locations.map(l => l.date.slice(0, 7)))
  if (e.storeEventPeriod) {
    let [y, m] = e.storeEventPeriod.from.slice(0, 7).split('-').map(Number)
    const end = e.storeEventPeriod.to.slice(0, 7)
    for (let i = 0; i < 36; i++) {
      const ym = `${y}-${String(m).padStart(2, '0')}`
      out.add(ym)
      if (ym >= end) break
      m++; if (m > 12) { m = 1; y++ }
    }
  }
  return [...out].sort()
}

/**
 * The number every "rarest first" ranking uses (card list, collection, share picture, landing pages).
 * - A hand-set population wins.
 * - Counted copies plus estimated ones (e.g. a serial card counted at Finals and estimated at store
 *   events): the low end of the estimate, so "at least 75" ranks as at least 428, not 75.
 * - Only an estimate: its middle value, the figure the site shows.
 * - Nothing countable: Infinity, so it sorts last.
 */
export function rarityCount(c: CardView): number {
  if (c.populationOverride) return c.population!
  if (c.estimate) return c.population !== null ? c.estimate.low : c.estimate.mid
  return c.population ?? Infinity
}

/** True when every way to get the card is counted or estimated (no line is unknown). */
export const fullyCounted = (c: CardView) =>
  !!c.populationOverride || !!c.boosterEstimate || (c.obtain.length > 0 && c.obtain.every(o => o.copies !== null || o.est) && !c.otherSources?.length)
