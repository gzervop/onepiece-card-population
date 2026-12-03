import { events } from '../data/events'
import { printings } from '../data/printings'
import type { EventSeries, Printing, PrizeTier, Region } from '../data/types'

export interface ObtainLine {
  event: EventSeries
  tier: PrizeTier
  copiesPerPlayer: number
  /** Events counted (locations with the standard prize line-up). */
  eventCount: number
  regions: Region[]
  /** Events in eventCount that were added manually (not on the official page). */
  manualCount: number
  /** null when the official site doesn't give enough to count. */
  copies: number | null
}

export interface CardView extends Printing {
  obtain: ObtainLine[]
  /** Sum of all known lines; null if every line is unknown. */
  population: number | null
  /** True when at least one way to get the card can't be counted. */
  partial: boolean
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
          regions: [...new Set(counted.map(l => l.region))],
          manualCount: counted.filter(l => l.source === 'manual').length,
          copies: known ? tier.playersPerEvent! * item.copiesPerPlayer * counted.length : null,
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
    return {
      ...p,
      obtain,
      population: known.length ? known.reduce((s, o) => s + o.copies!, 0) : null,
      partial: obtain.some(o => o.copies === null),
    }
  })
}
