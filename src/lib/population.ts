import { events } from '../data/events'
import { printings } from '../data/printings'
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

function linesFor(p: Printing): ObtainLine[] {
  const out: ObtainLine[] = []
  for (const event of events) {
    const counted = event.locations.filter(l => l.standardPrizes !== false)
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
            : !known && event.estimate && tier.playersPerEvent !== null
            ? { mid: tier.playersPerEvent * item.copiesPerPlayer * event.estimate.events, low: tier.playersPerEvent * item.copiesPerPlayer * event.estimate.low, high: tier.playersPerEvent * item.copiesPerPlayer * event.estimate.high }
            : null,
        })
      }
    }
  }
  return out
}

export function buildCards(): CardView[] {
  return printings.map(p => {
    const obtain = linesFor(p)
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
      estimate: obtain.some(o => o.est) ? obtain.reduce((a, o) => o.est ? { mid: a.mid + o.est.mid, low: a.low + o.est.low, high: a.high + o.est.high } : a, { mid: calculated ?? 0, low: calculated ?? 0, high: calculated ?? 0 }) : null,
      population: p.populationOverride ? p.populationOverride.value : calculated,
      partial: !p.populationOverride && (obtain.some(o => o.copies === null) || !!p.otherSources?.length),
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
