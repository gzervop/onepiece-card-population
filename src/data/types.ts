// Data model for the collector.
//
// Population = copies given out, worked out from the official events pages:
//   prize slots per event (e.g. Top 8 = 8) x copies per player x number of events.
//
// The model is split so new things can be added without touching the rest:
//   Printing  - one collectible version of a card (base, alt art, serial...).
//   EventSeries - one event page on the official site (e.g. Treasure Cup Dec 2026)
//                 with its list of event dates/locations and its prize tiers.
//   PrizeTier - a placement or participation tier and what it hands out.

export type Region = 'North America' | 'Europe' | 'Oceania' | 'Latin America' | 'Japan'

export type Variant =
  | 'Base'
  | 'Alt art'
  | 'Top 8 alt art'
  | 'Top 16 alt art'
  | 'Top 32 alt art'
  | 'Top 64 alt art'
  | 'Other alt art'
  | 'Serial number'
  | 'Finalist'
  | 'Champion'
  | 'Promo'
  | 'Winner promo'
  | 'Trophy'
  | 'Uncut sheet'
  | 'Jumbo card'
  | 'Manga rare'
  | 'SP'
  | 'Gold SP'
  | 'Silver SP'
  | 'SSP'
  | 'Crew parallel'

export type Category = 'Leader' | 'Character' | 'Event' | 'Stage'
export type Color = 'Red' | 'Green' | 'Blue' | 'Purple' | 'Black' | 'Yellow'

export interface Printing {
  /** Unique id, card number plus a suffix for the version, e.g. "OP15-119_rs2". */
  id: string
  /** Official card number, e.g. "OP15-119" or "P-161". */
  cardNumber: string
  name: string
  imageUrl: string
  /** Shown with the image when it is not an official picture (for example an edited preview). */
  imageNote?: string
  variant: Variant
  category?: Category
  colors?: Color[]
  /** Free text from the official page, e.g. "Treasure Cup August 2026 Top 8 Alt-Art". */
  description?: string
  /** A population set by hand; replaces the calculated total. */
  populationOverride?: { value: number; note: string }
  /** Serial cards: how many were printed (the "/N" on the card). The population stays the copies given out so far. */
  printRun?: number
  /** Short note shown next to the population, e.g. "(Also given in Local EGB)". */
  populationNote?: string
  /** Alt-art tier group when it can't be read from the prize tiers, e.g. '8'. */
  altTier?: '8' | '16' | '32' | '64'
  /** Illustrator, as printed on the official card image. */
  artist?: string
  /** Ways to get the card that can't be counted, e.g. a random pull from an event pack. */
  otherSources?: { label: string; url?: string; note?: string }[]
  /** Credit or note for an image that isn't from the official site (shown under the image). */
  imageCredit?: string
  /**
   * Booster pack cards (manga rares): Bandai doesn't publish print runs, so the population is an
   * estimate from the PSA population (graded copies / assumed share that gets graded). See manga.ts.
   */
  boosterEstimate?: { mid: number; low: number; high: number; set: string
    /** English PSA graded copies when read; left out when there are too few to go by. */
    graded?: number; ownOdds?: boolean
    /** SP cards: average PSA count of the set's two most graded SPs, which the estimate is worked out from (see sp.ts). */
    setTop?: number
    /** Young sets: months since the English release, and how much the PSA count is scaled up to where it should end up. */
    growth?: { months: number; factor: number }
    /** How the number was reached when it isn't the usual set average, e.g. "averaged across the gold and silver versions". */
    basis?: string }
}

export type EventKind = 'Treasure Cup' | 'Flame-Flame Fruit' | 'Regionals' | 'Extra Grand Battle' | 'Finals' | 'Store Championship' | 'Special event' | 'Side event' | 'Random pack' | 'Store event'

export interface EventLocation {
  date: string // ISO date of the first day
  city: string
  country: string
  region: Region
  /** False when the page says this location gives out different prizes. */
  standardPrizes?: boolean
  /** 'manual' = added by us, not listed on the official page. Defaults to 'official'. */
  source?: 'official' | 'manual'
  sourceNote?: string
}

export interface PrizeItem {
  printingId: string
  /** Copies each qualifying player receives. */
  copiesPerPlayer: number
}

export interface PrizeTier {
  /** Label as written on the page, e.g. "Top 64", "Champion", "Participation". */
  label: string
  /**
   * Players who get this tier at one event (Top 64 = 64, Champion = 1).
   * null when the official site doesn't publish it (e.g. participation, store counts).
   */
  playersPerEvent: number | null
  items: PrizeItem[]
  /**
   * Random packs: each card is an expected value (equal odds for every card in the pack),
   * so these lines are shown only as estimates. playersLow/High give the range when the
   * number of players in the tier depends on attendance.
   */
  random?: { pack: string; packs: number; perPack: number; types: number; playersLow: number; playersHigh: number }
}

export interface EventSeries {
  id: string
  name: string
  kind: EventKind
  url: string
  /** When the page was read. */
  collectedOn: string
  /**
   * Known locations. For store events the official site doesn't list stores,
   * so this is empty and population stays unknown.
   */
  locations: EventLocation[]
  prizeTiers: PrizeTier[]
  /** For store events with no listed locations: the period they ran, used by the date filters. */
  storeEventPeriod?: { from: string; to: string }
  /** Estimated number of events when the site doesn't list them. Shown only as a labelled estimate. */
  estimate?: { events: number; low: number; high: number; note: string
    /** The venue-days behind the estimate (one ISO date each), so upcoming ones can be left out. */
    dates?: string[] }
  notes?: string[]
}
