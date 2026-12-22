import type { EventLocation, EventSeries, Region } from './types'
import { packEvents } from './packs.ts'

const loc = (date: string, city: string, country: string, region: Region, standardPrizes = true): EventLocation =>
  ({ date, city, country, region, standardPrizes })

const NA: Region = 'North America', EU: Region = 'Europe', OC: Region = 'Oceania', LA: Region = 'Latin America'

const CSF1 = ['OP07-066', 'OP07-109', 'OP10-033', 'OP10-092', 'ST15-005', 'ST17-003'].map(n => n + '_CSF1')

export const events: EventSeries[] = [
  {
    id: 'tc-aug-2026',
    name: 'Treasure Cup August 2026',
    kind: 'Treasure Cup',
    url: 'https://en.onepiece-cardgame.com/events/treasure-cup-august-2026.html',
    collectedOn: '2026-12-03',
    notes: [
      'Gen Con 2026 had a different prize line-up, so it is counted separately as "Treasure Cup August 2026 (Gen Con version)".',
      'Includes the BCG Fest side event Treasure Cups: Utrecht on Saturday Sept 5 (Sunday Sept 6 was already listed) and 3 in Dallas (Sept 19, and two on Sept 20). Source: bcgfest-u-sideevents.html and bcgfest-d-sideevents.html.',
    ],
    locations: [
      loc('2026-07-30', 'Indianapolis, IN', 'USA', NA, false),
      loc('2026-08-09', 'Oklahoma City, OK', 'USA', NA),
      loc('2026-08-15', 'Calgary, AB', 'Canada', NA),
      loc('2026-08-29', 'Kissimmee, FL', 'USA', NA),
      loc('2026-09-13', 'Hampton, VA', 'USA', NA),
      loc('2026-09-27', 'Gatineau, QC', 'Canada', NA),
      { ...loc('2026-09-19', 'Dallas, TX (BCG Fest, Sat)', 'USA', NA), sourceNote: 'BCG Fest Dallas side event' },
      { ...loc('2026-09-20', 'Dallas, TX (BCG Fest, Sun 9:00)', 'USA', NA), sourceNote: 'BCG Fest Dallas side event' },
      { ...loc('2026-09-20', 'Dallas, TX (BCG Fest, Sun 9:45)', 'USA', NA), sourceNote: 'BCG Fest Dallas side event' },
      loc('2026-08-16', 'Zagreb', 'Croatia', EU),
      loc('2026-08-23', 'Malmö', 'Sweden', EU),
      { ...loc('2026-09-05', 'Utrecht (BCG Fest, Sat)', 'Netherlands', EU), sourceNote: 'BCG Fest Utrecht side event' },
      loc('2026-09-06', 'Utrecht', 'Netherlands', EU),
      loc('2026-09-13', 'Athens', 'Greece', EU),
      loc('2026-09-27', 'Prague', 'Czechia', EU),
      loc('2026-08-30', 'Auckland', 'New Zealand', OC),
      loc('2026-09-06', 'Brisbane', 'Australia', OC),
      loc('2026-08-15', 'Santiago', 'Chile', LA),
      loc('2026-09-19', 'Mexico City', 'Mexico', LA),
    ],
    prizeTiers: [
      { label: 'Top 2 (2nd and Champion)', playersPerEvent: 2, items: [{ printingId: 'UNCUT_OP-15', copiesPerPlayer: 1 }] },
      { label: 'Top 64', playersPerEvent: 64, items: [{ printingId: 'OP15-092_tc-aug26', copiesPerPlayer: 1 }] },
      { label: 'Top 16', playersPerEvent: 16, items: [{ printingId: 'OP15-113_tc-aug26', copiesPerPlayer: 1 }] },
      { label: 'Top 8', playersPerEvent: 8, items: [{ printingId: 'OP16-032_tc-aug26', copiesPerPlayer: 1 }] },
      { label: 'Top 4', playersPerEvent: 4, items: [{ printingId: 'OP12-020_serial', copiesPerPlayer: 1 }] },
    ],
  },
  {
    id: 'tc-dec-2026',
    name: 'Treasure Cup December 2026',
    kind: 'Treasure Cup',
    url: 'https://en.onepiece-cardgame.com/events/treasure-cup-dec-2026.html',
    collectedOn: '2026-12-03',
    locations: [
      loc('2026-12-06', 'Peoria, IL', 'USA', NA),
      loc('2026-12-12', 'Montréal, QC', 'Canada', NA),
      loc('2026-12-12', 'Kissimmee, FL', 'USA', NA),
      loc('2026-12-19', 'Monroeville, PA', 'USA', NA),
      loc('2027-01-09', 'Orlando, FL', 'USA', NA),
      loc('2026-12-06', 'Munich', 'Germany', EU),
      loc('2026-12-06', 'Utrecht', 'Netherlands', EU),
      loc('2026-12-13', 'Rungis', 'France', EU),
      loc('2027-01-15', 'London', 'UK', EU),
      loc('2026-12-20', 'Flemington, VIC', 'Australia', OC),
      loc('2027-01-22', 'Melbourne, VIC', 'Australia', OC),
      loc('2026-12-05', 'Santiago', 'Chile', LA),
      loc('2026-12-05', 'Mexico City', 'Mexico', LA),
    ],
    prizeTiers: [
      { label: 'Top 2 (2nd and Champion)', playersPerEvent: 2, items: [{ printingId: 'UNCUT_OP-16', copiesPerPlayer: 1 }] },
      { label: 'Top 64', playersPerEvent: 64, items: [{ printingId: 'OP16-015_tc-dec26', copiesPerPlayer: 1 }] },
      { label: 'Top 16', playersPerEvent: 16, items: [{ printingId: 'OP17-027_tc-dec26', copiesPerPlayer: 1 }] },
      { label: 'Top 8', playersPerEvent: 8, items: [{ printingId: 'ST32-003_tc-dec26', copiesPerPlayer: 1 }] },
    ],
  },
  {
    id: 'regionals-s2-26-27',
    name: 'Regionals Season 2 (26-27)',
    kind: 'Regionals',
    url: 'https://en.onepiece-cardgame.com/events/regional-season2-26-27.html',
    collectedOn: '2026-12-03',
    locations: [
      loc('2026-08-01', 'Indianapolis, IN', 'USA', NA), loc('2026-08-08', 'Oklahoma City, OK', 'USA', NA),
      loc('2026-08-15', 'Calgary, AB', 'Canada', NA), loc('2026-08-29', 'Kissimmee, FL', 'USA', NA),
      loc('2026-09-12', 'Hampton, VA', 'USA', NA), loc('2026-09-26', 'Gatineau, QC', 'Canada', NA),
      loc('2026-11-07', 'Pomona, CA', 'USA', NA), loc('2026-11-14', 'Niagara Falls, ON', 'Canada', NA),
      loc('2026-11-14', 'Knoxville, TN', 'USA', NA), loc('2026-11-21', 'Oklahoma City, OK', 'USA', NA),
      loc('2026-12-06', 'Peoria, IL', 'USA', NA), loc('2026-12-12', 'Montréal, QC', 'Canada', NA),
      loc('2026-12-12', 'Kissimmee, FL', 'USA', NA), loc('2026-12-19', 'Monroeville, PA', 'USA', NA),
      loc('2026-08-15', 'Zagreb', 'Croatia', EU), loc('2026-08-22', 'Malmö', 'Sweden', EU),
      loc('2026-09-05', 'Utrecht', 'Netherlands', EU), loc('2026-09-12', 'Athens', 'Greece', EU),
      loc('2026-09-26', 'Prague', 'Czechia', EU), loc('2026-10-03', 'London', 'UK', EU),
      loc('2026-11-07', 'Porto', 'Portugal', EU), loc('2026-11-14', 'Bordeaux', 'France', EU),
      loc('2026-11-21', 'Bristol', 'UK', EU), loc('2026-11-28', 'Elche', 'Spain', EU),
      loc('2026-12-05', 'Munich', 'Germany', EU), loc('2026-12-05', 'Utrecht', 'Netherlands', EU),
      loc('2026-12-12', 'Rungis', 'France', EU),
      loc('2026-08-29', 'Auckland', 'New Zealand', OC), loc('2026-09-05', 'Brisbane', 'Australia', OC),
      loc('2026-11-07', 'Sydney', 'Australia', OC), loc('2026-12-19', 'Flemington, VIC', 'Australia', OC),
      loc('2026-09-19', 'Mexico City', 'Mexico', LA), loc('2026-09-26', 'Santiago', 'Chile', LA),
      loc('2026-10-24', 'Monterrey', 'Mexico', LA), loc('2026-11-14', 'São Paulo', 'Brazil', LA),
      loc('2026-12-05', 'Santiago', 'Chile', LA), loc('2026-12-05', 'Mexico City', 'Mexico', LA),
    ],
    prizeTiers: [
      { label: 'Top 64', playersPerEvent: 64, items: [{ printingId: 'OP15-108_rs2', copiesPerPlayer: 1 }] },
      { label: 'Top 32', playersPerEvent: 32, items: ['OP07-015_F', 'OP08-047_F', 'OP14-026_F', 'OP14-107_F'].map(printingId => ({ printingId, copiesPerPlayer: 1 })) },
      { label: 'Top 16', playersPerEvent: 16, items: [{ printingId: 'OP15-109_rs2', copiesPerPlayer: 1 }] },
      { label: 'Top 8', playersPerEvent: 8, items: [{ printingId: 'OP15-119_rs2', copiesPerPlayer: 1 }, { printingId: 'EB04-061_serial', copiesPerPlayer: 1 }] },
      { label: 'Champion', playersPerEvent: 1, items: ['OP07-015_C', 'OP08-047_C', 'OP14-026_C', 'OP14-107_C'].map(printingId => ({ printingId, copiesPerPlayer: 1 })) },
    ],
  },
  {
    id: 'store-op18',
    name: 'OP-18 Release Store Tournament',
    kind: 'Store event',
    url: 'https://en.onepiece-cardgame.com/events/store-tournament-op18.html',
    collectedOn: '2026-12-03',
    notes: ['Held at stores from Nov 20 to Dec 17, 2026. The official site does not publish how many stores or players took part, so the population is unknown.'],
    locations: [], storeEventPeriod: { from: '2026-11-20', to: '2026-12-17' },
    prizeTiers: [
      { label: 'Participation', playersPerEvent: null, items: [{ printingId: 'P-161', copiesPerPlayer: 1 }] },
      { label: 'Winner + 1 lucky prize', playersPerEvent: 2, items: [{ printingId: 'P-161_win', copiesPerPlayer: 1 }] },
    ],
  },
]

// ---- Past events (from https://en.onepiece-cardgame.com/events/list_end.php) ----
type L = [date: string, city: string, country: string]
const many = (region: Region, rows: L[]) => rows.map(([d, c, k]) => loc(d, c, k, region))
const one = (printingId: string) => [{ printingId, copiesPerPlayer: 1 }]
const set = (...ids: string[]) => ids.map(printingId => ({ printingId, copiesPerPlayer: 1 }))

events.push(
  {
    id: 'tc-nov-2025', name: 'Treasure Cup November 2025', kind: 'Treasure Cup',
    url: 'https://en.onepiece-cardgame.com/events/2025/treasure_cup_november/', collectedOn: '2026-12-03',
    notes: ['North America and Oceania rounds were played online. The cancelled Santiago event (Dec 6) is left out.'],
    locations: [
      ...many(NA, [['2025-11-02', 'Online', 'USA/Canada'], ['2025-11-09', 'Online', 'USA/Canada'], ['2025-11-16', 'Online', 'USA/Canada'], ['2025-11-23', 'Online', 'USA/Canada']]),
      ...many(OC, [['2025-11-15', 'Online', 'Oceania'], ['2025-11-23', 'Online', 'Oceania']]),
      ...many(EU, [['2025-11-02', 'Warsaw', 'Poland'], ['2025-11-08', 'Hof', 'Germany'], ['2025-11-16', 'Sabadell', 'Spain'], ['2025-11-23', 'Edinburgh', 'UK']]),
      ...many(LA, [['2025-11-07', 'Mexico City', 'Mexico'], ['2025-11-08', 'São Paulo', 'Brazil'], ['2025-12-27', 'San Isidro', 'Peru'], ['2025-12-27', 'Santiago', 'Chile']]),
    ],
    prizeTiers: [
      { label: 'Top 2 (2nd and Champion)', playersPerEvent: 2, items: one('UNCUT_OP-12') },
      { label: 'Top 64', playersPerEvent: 64, items: one('OP12-015_tc-nov25') },
      { label: 'Top 16', playersPerEvent: 16, items: one('OP12-031_tc-nov25') },
      { label: 'Top 8', playersPerEvent: 8, items: one('OP10-005_tc-nov25') },
      { label: 'Top 4', playersPerEvent: 4, items: one('OP12-020_serial') },
    ],
  },
  {
    id: 'tc-mar-2026', name: 'Treasure Cup March 2026', kind: 'Treasure Cup',
    url: 'https://en.onepiece-cardgame.com/events/2026/treasure_cup_march/', collectedOn: '2026-12-03',
    locations: [
      ...many(NA, [['2026-03-22', 'Mesquite, TX', 'USA'], ['2026-03-29', 'Pomona, CA', 'USA']]),
      ...many(OC, [['2026-03-22', 'Melbourne, VIC', 'Australia']]),
      ...many(EU, [['2026-03-22', 'Bonn', 'Germany'], ['2026-04-12', 'Lille', 'France']]),
      ...many(LA, [['2026-03-29', 'Santiago', 'Chile'], ['2026-03-29', 'Naucalpan de Juárez', 'Mexico']]),
    ],
    prizeTiers: [
      { label: 'Top 2 (2nd and Champion)', playersPerEvent: 2, items: one('UNCUT_OP-13') },
      { label: 'Top 64', playersPerEvent: 64, items: one('OP13-016_tc-mar26') },
      { label: 'Top 16', playersPerEvent: 16, items: one('OP13-119_tc-mar26') },
      { label: 'Top 8', playersPerEvent: 8, items: one('OP13-118_tc-mar26') },
      { label: 'Top 4', playersPerEvent: 4, items: one('OP12-020_serial') },
    ],
  },
  {
    id: 'tc-may-2026', name: 'Treasure Cup May 2026', kind: 'Treasure Cup',
    url: 'https://en.onepiece-cardgame.com/events/treasure-cup-may-2026.html', collectedOn: '2026-12-03',
    notes: [
      'São Paulo had two separate events (May and July); both are counted.',
      'Versus Games Orlando (May 22-24) and Top Cut Peoria (June 20-21) had a separate registration for each day, so each day counts as its own event. Venues with one registration over several days count once.',
      'Includes 3 events at UK Games Expo, Birmingham, UK on 29, 30 and 31 May 2026. They are listed on the UK Games Expo page (https://en.onepiece-cardgame.com/events/2026/uk_games_expo/), not on the Treasure Cup page.',
    ],
    locations: [
      ...[29, 30, 31].map(d => ({ ...loc(`2026-05-${d}`, 'Birmingham (UK Games Expo)', 'UK', EU), source: 'manual' as const, sourceNote: 'UK Games Expo 2026 side event, from https://en.onepiece-cardgame.com/events/2026/uk_games_expo/ (not on the Treasure Cup page)' })),
      ...many(NA, [['2026-05-16', 'Toronto, ON', 'Canada'], ['2026-05-22', 'Orlando, FL (day 1)', 'USA'], ['2026-05-23', 'Orlando, FL (day 2)', 'USA'], ['2026-05-24', 'Orlando, FL (day 3)', 'USA'], ['2026-06-13', 'Toronto, ON', 'Canada'], ['2026-06-14', 'Los Angeles, CA', 'USA'], ['2026-06-20', 'Peoria, IL (day 1)', 'USA'], ['2026-06-21', 'Peoria, IL (day 2)', 'USA'], ['2026-06-27', 'Toronto, ON', 'Canada'], ['2026-07-11', 'Hampton, VA', 'USA'], ['2026-07-25', 'Peoria, IL', 'USA']]),
      ...many(OC, [['2026-05-10', 'Brisbane', 'Australia'], ['2026-05-24', 'Hurstville', 'Australia'], ['2026-06-07', 'Perth', 'Australia']]),
      ...many(EU, [['2026-05-03', 'Warsaw', 'Poland'], ['2026-05-10', 'Sabadell', 'Spain'], ['2026-05-24', 'Venice', 'Italy'], ['2026-06-07', 'Lucca', 'Italy'], ['2026-06-28', 'Labège', 'France'], ['2026-07-04', 'Bielefeld', 'Germany'], ['2026-07-12', 'Utrecht', 'Netherlands'], ['2026-07-19', 'Wolverhampton', 'UK'], ['2026-07-26', 'Sofia', 'Bulgaria']]),
      ...many(LA, [['2026-05-02', 'São Paulo', 'Brazil'], ['2026-05-17', 'Mérida', 'Mexico'], ['2026-06-07', 'Santiago', 'Chile'], ['2026-06-21', 'Mexico City', 'Mexico'], ['2026-07-18', 'São Paulo', 'Brazil'], ['2026-07-26', 'Puebla', 'Mexico']]),
    ],
    prizeTiers: [
      { label: 'Top 2 (2nd and Champion)', playersPerEvent: 2, items: one('UNCUT_OP14-EB04') },
      { label: 'Top 64', playersPerEvent: 64, items: one('OP14-031_tc-may26') },
      { label: 'Top 16', playersPerEvent: 16, items: one('OP13-108_tc-may26') },
      { label: 'Top 8', playersPerEvent: 8, items: one('OP15-060_tc-may26') },
      { label: 'Top 4', playersPerEvent: 4, items: one('OP12-020_serial') },
    ],
  },
  {
    id: 'regionals-s2-25-26', name: 'Regionals Season 2 (25-26)', kind: 'Regionals',
    url: 'https://en.onepiece-cardgame.com/events/2025/championship/offline_regional_season2.php', collectedOn: '2026-12-03',
    notes: ['Finalist and Champion card sets identified from the set images. The cancelled Santiago event (Dec 6) is left out.'],
    locations: [
      ...many(NA, [['2025-08-01', 'Indianapolis, IN', 'USA'], ['2025-09-06', 'Kissimmee, FL', 'USA'], ['2025-09-06', 'Toronto, ON', 'Canada'], ['2025-10-04', 'Peoria, IL', 'USA'], ['2025-10-18', 'Los Angeles, CA', 'USA'], ['2025-11-01', 'New Orleans, LA', 'USA'], ['2025-11-08', 'San Diego, CA', 'USA'], ['2025-11-09', 'College Park, MD', 'USA'], ['2025-11-22', 'Miami, FL', 'USA'], ['2025-12-06', 'Toronto, ON', 'Canada'], ['2025-12-06', 'Fort Worth, TX', 'USA'], ['2025-12-13', 'Pasadena, CA', 'USA'], ['2025-12-13', 'Peoria, IL', 'USA']]),
      ...many(EU, [['2025-08-02', 'Rungis', 'France'], ['2025-08-09', 'Porto', 'Portugal'], ['2025-08-16', 'Manchester', 'UK'], ['2025-08-23', 'Berlin', 'Germany'], ['2025-08-30', 'Bologna', 'Italy'], ['2025-09-06', 'Madrid', 'Spain'], ['2025-09-20', 'Athens', 'Greece'], ['2025-09-27', 'Zagreb', 'Croatia'], ['2025-09-27', 'Seville', 'Spain'], ['2025-10-11', 'Busto Arsizio', 'Italy'], ['2025-10-11', 'Vaulx-en-Velin', 'France'], ['2025-10-18', 'Bonn', 'Germany'], ['2025-11-01', 'Warsaw', 'Poland'], ['2025-11-08', 'Utrecht', 'Netherlands'], ['2025-11-15', 'Bordeaux', 'France'], ['2025-11-22', 'Edinburgh', 'UK']]),
      ...many(OC, [['2025-08-16', 'Adelaide', 'Australia'], ['2025-08-30', 'Auckland', 'New Zealand'], ['2025-09-27', 'Brisbane', 'Australia'], ['2025-11-08', 'Hurstville', 'Australia'], ['2025-12-13', 'Melbourne', 'Australia']]),
      ...many(LA, [['2025-08-02', 'São Paulo', 'Brazil'], ['2025-08-30', 'Santiago', 'Chile'], ['2025-09-27', 'Santiago', 'Chile'], ['2025-09-27', 'Mexico City', 'Mexico'], ['2025-11-07', 'Mexico City', 'Mexico'], ['2025-11-08', 'São Paulo', 'Brazil'], ['2025-12-27', 'San Isidro', 'Peru']]),
    ],
    prizeTiers: [
      { label: 'Top 32', playersPerEvent: 32, items: [{ printingId: 'EB01-003_F25B', copiesPerPlayer: 1 }, { printingId: 'OP07-047_F25B', copiesPerPlayer: 1 }, { printingId: 'P-085_F25B', copiesPerPlayer: 1 }, { printingId: 'P-089_F25B', copiesPerPlayer: 1 }] },
      { label: 'Champion', playersPerEvent: 1, items: [{ printingId: 'EB01-003_C25B', copiesPerPlayer: 1 }, { printingId: 'OP07-047_C25B', copiesPerPlayer: 1 }, { printingId: 'P-085_C25B', copiesPerPlayer: 1 }, { printingId: 'P-089_C25B', copiesPerPlayer: 1 }] },
      { label: 'Top 64', playersPerEvent: 64, items: one('OP09-013_rs2-25') },
      { label: 'Top 16', playersPerEvent: 16, items: one('OP09-009_rs2-25') },
      { label: 'Top 8', playersPerEvent: 8, items: set('OP09-004_rs2-25', 'OP07-119_serial') },
    ],
  },
  {
    id: 'regionals-s1-26-27', name: 'Regionals Season 1 (26-27)', kind: 'Regionals',
    url: 'https://en.onepiece-cardgame.com/events/regional-season1-26-27.html', collectedOn: '2026-12-03',
    locations: [
      ...many(NA, [['2026-03-21', 'Mesquite, TX', 'USA'], ['2026-03-28', 'Pomona, CA', 'USA'], ['2026-05-16', 'Toronto, ON', 'Canada'], ['2026-05-23', 'Orlando, FL', 'USA'], ['2026-06-13', 'Toronto, ON', 'Canada'], ['2026-06-13', 'Los Angeles, CA', 'USA'], ['2026-06-20', 'Peoria, IL', 'USA'], ['2026-06-27', 'Toronto, ON', 'Canada'], ['2026-07-11', 'Hampton, VA', 'USA'], ['2026-07-25', 'Peoria, IL', 'USA']]),
      ...many(EU, [['2026-03-21', 'Bonn', 'Germany'], ['2026-04-11', 'Lille', 'France'], ['2026-05-02', 'Warsaw', 'Poland'], ['2026-05-09', 'Sabadell', 'Spain'], ['2026-05-23', 'Venice', 'Italy'], ['2026-06-06', 'Lucca', 'Italy'], ['2026-06-27', 'Labège', 'France'], ['2026-07-04', 'Bielefeld', 'Germany'], ['2026-07-11', 'Utrecht', 'Netherlands'], ['2026-07-18', 'Wolverhampton', 'UK'], ['2026-07-25', 'Sofia', 'Bulgaria']]),
      ...many(OC, [['2026-03-21', 'Melbourne', 'Australia'], ['2026-05-09', 'Brisbane', 'Australia'], ['2026-05-23', 'Hurstville', 'Australia'], ['2026-06-06', 'Perth', 'Australia']]),
      ...many(LA, [['2026-03-28', 'Santiago', 'Chile'], ['2026-03-28', 'Naucalpan de Juárez', 'Mexico'], ['2026-05-02', 'São Paulo', 'Brazil'], ['2026-05-16', 'Mérida', 'Mexico'], ['2026-06-06', 'Santiago', 'Chile'], ['2026-06-20', 'Mexico City', 'Mexico'], ['2026-07-18', 'São Paulo', 'Brazil'], ['2026-07-25', 'Puebla', 'Mexico']]),
    ],
    prizeTiers: [
      { label: 'Top 64', playersPerEvent: 64, items: one('OP14-112_rs1') },
      { label: 'Top 32', playersPerEvent: 32, items: set('OP07-113_F1', 'OP12-071_F', 'OP12-089_F', 'ST12-003_F') },
      { label: 'Top 16', playersPerEvent: 16, items: one('OP14-120_rs1') },
      { label: 'Top 8', playersPerEvent: 8, items: set('OP14-119_rs1', 'EB04-061_serial') },
      { label: 'Champion', playersPerEvent: 1, items: set('OP07-113_C1', 'OP12-071_C', 'OP12-089_C', 'ST12-003_C') },
    ],
  },
  {
    id: 'finals-s1-25-26', name: 'Championship 25-26 Finals Season 1', kind: 'Finals',
    url: 'https://en.onepiece-cardgame.com/events/2025/championship/finals_season1.php', collectedOn: '2026-12-03',
    notes: ['Two Finals: Europe (CS-International, Rungis, Aug 2-3, 2025) and North America (BCG Fest Dallas, Sept 20-21, 2025). Prize tiers stack: the Top 8 also get the Top 16 prizes, and 2nd-4th place also get the Top 8 and Top 16 prizes. The random packs are shown separately as equal-odds estimates. The Winner Card Set 1 (x6) has no image on the page; it is assumed to hold the same 6 cards as Finalist Card Set 1.'],
    locations: [loc('2025-08-02', 'Rungis', 'France', EU), loc('2025-09-20', 'Dallas, TX (BCG Fest)', 'USA', NA)],
    prizeTiers: [
      { label: 'Champion', playersPerEvent: 1, items: CSF1.map(id => ({ printingId: id.replace('_CSF1', '_CSW1'), copiesPerPlayer: 6 })) },
      { label: 'Top 8', playersPerEvent: 8, items: one('JUMBO_OP09-061') },
      { label: 'Top 16', playersPerEvent: 16, items: CSF1.map(id => ({ printingId: id, copiesPerPlayer: 2 })) },
      { label: 'Top 8', playersPerEvent: 8, items: CSF1.map(id => ({ printingId: id, copiesPerPlayer: 3 })) },
      { label: '2nd-4th Place', playersPerEvent: 3, items: CSF1.map(id => ({ printingId: id, copiesPerPlayer: 3 })) },
      { label: '1st Place', playersPerEvent: 1, items: one('ST21-015_1st') },
      { label: '2nd Place', playersPerEvent: 1, items: one('ST21-015_2nd') },
      { label: '3rd Place', playersPerEvent: 1, items: one('ST21-015_3rd') },
    ],
  },
  {
    id: 'finals-s2-25-26', name: 'Championship 25-26 Finals Season 2', kind: 'Finals',
    url: 'https://en.onepiece-cardgame.com/events/2025/championship/finals_season2.php', collectedOn: '2026-12-03',
    notes: ['One Finals per region: Düsseldorf, Las Vegas, Melbourne, Santiago and Mexico City. The page notes some Las Vegas prizes may have changed. Las Vegas Top 8 got 2 Finalist Card Sets instead of 3; counted as 3 like the others.'],
    locations: [
      loc('2025-12-13', 'Düsseldorf', 'Germany', EU), loc('2026-02-14', 'Las Vegas, NV', 'USA', NA),
      loc('2026-01-24', 'Melbourne', 'Australia', OC), loc('2025-12-27', 'Santiago', 'Chile', LA), loc('2026-01-17', 'Mexico City', 'Mexico', LA),
    ],
    prizeTiers: [
      { label: 'Top 16', playersPerEvent: 16, items: [{ printingId: 'OP06-063_CSF2', copiesPerPlayer: 2 }, { printingId: 'OP09-043_CSF2', copiesPerPlayer: 2 }, { printingId: 'OP09-089_CSF2', copiesPerPlayer: 2 }, { printingId: 'OP10-107_CSF2', copiesPerPlayer: 2 }, { printingId: 'P-069_CSF2', copiesPerPlayer: 2 }] },
      { label: 'Top 8', playersPerEvent: 8, items: [{ printingId: 'OP06-063_CSF2', copiesPerPlayer: 3 }, { printingId: 'OP09-043_CSF2', copiesPerPlayer: 3 }, { printingId: 'OP09-089_CSF2', copiesPerPlayer: 3 }, { printingId: 'OP10-107_CSF2', copiesPerPlayer: 3 }, { printingId: 'P-069_CSF2', copiesPerPlayer: 3 }] },
      { label: '2nd-4th Place', playersPerEvent: 3, items: [{ printingId: 'OP06-063_CSF2', copiesPerPlayer: 3 }, { printingId: 'OP09-043_CSF2', copiesPerPlayer: 3 }, { printingId: 'OP09-089_CSF2', copiesPerPlayer: 3 }, { printingId: 'OP10-107_CSF2', copiesPerPlayer: 3 }, { printingId: 'P-069_CSF2', copiesPerPlayer: 3 }] },
      { label: 'Champion', playersPerEvent: 1, items: [{ printingId: 'OP06-063_CSW2', copiesPerPlayer: 6 }, { printingId: 'OP09-043_CSW2', copiesPerPlayer: 6 }, { printingId: 'OP09-089_CSW2', copiesPerPlayer: 6 }, { printingId: 'OP10-107_CSW2', copiesPerPlayer: 6 }, { printingId: 'P-069_CSW2', copiesPerPlayer: 6 }] },
      { label: 'Top 8', playersPerEvent: 8, items: one('JUMBO_OP13-003') },
      { label: '1st Place', playersPerEvent: 1, items: one('ST21-015_1st') },
      { label: '2nd Place', playersPerEvent: 1, items: one('ST21-015_2nd') },
      { label: '3rd Place', playersPerEvent: 1, items: one('ST21-015_3rd') },
    ],
  },
)

// Gen Con 2026 ran its own smaller Treasure Cup with a different prize line-up.
// Its Regionals Season 2 event (Aug 1, Indianapolis) is already counted in 'regionals-s2-26-27'.
events.push({
  id: 'tc-aug-2026-gencon', name: 'Treasure Cup August 2026 (Gen Con version)', kind: 'Treasure Cup',
  url: 'https://en.onepiece-cardgame.com/events/gencon2026.html', collectedOn: '2026-12-03',
  notes: ['Side Event 3 at Gen Con 2026. Prize tiers are smaller than a normal Treasure Cup: the Top 64 card goes to the Top 16, the Top 16 card to the Top 4, the Top 8 card to the Top 2, and the serial card to the Champion.'],
  locations: [loc('2026-07-30', 'Indianapolis, IN (Gen Con)', 'USA', NA)],
  prizeTiers: [
    { label: 'Top 16', playersPerEvent: 16, items: one('OP15-092_tc-aug26') },
    { label: 'Top 4', playersPerEvent: 4, items: one('OP15-113_tc-aug26') },
    { label: 'Top 2', playersPerEvent: 2, items: one('OP16-032_tc-aug26') },
    { label: 'Champion', playersPerEvent: 1, items: one('OP12-020_serial') },
  ],
})

// Extra Grand Battle
// Store EGB May 2026: Greece had 8 events. Scaled worldwide (NA, EU, OC, LATAM) from the Regionals share,
// the Store Championship estimate and the PSA population, then raised by 100 on the owner's judgement.
const egbStoreEstimate = { events: 550, low: 350, high: 850, note: 'Estimate: about 550 stores ran it (range 350-850). Greece had 8. Scaled from Greece\'s share of Regionals and Store Championships and checked against the PSA population, then set 100 higher on the owner\'s judgement.' }
const at2 =(r: Region, d: string, c: string, k: string) => ({ ...loc(d, c, k, r), sourceNote: 'BCG Fest side event' })
events.push(
  {
    id: 'egb-l-2026', name: 'Large Scale Extra Grand Battle 2026', kind: 'Extra Grand Battle',
    url: 'https://en.onepiece-cardgame.com/events/extra-grand-battle-l-2026.html', collectedOn: '2026-12-03',
    notes: ['Includes the BCG Fest side event EGBs with the same prizes: 2 in Utrecht (Sept 5 and 6) and 3 in Dallas (Sept 19, and two on Sept 20). Source: bcgfest-u-sideevents.html and bcgfest-d-sideevents.html.'],
    locations: [
      at2(EU, '2026-09-05', 'Utrecht (BCG Fest, Sat)', 'Netherlands'), at2(EU, '2026-09-06', 'Utrecht (BCG Fest, Sun)', 'Netherlands'),
      at2(NA, '2026-09-19', 'Dallas, TX (BCG Fest, Sat)', 'USA'), at2(NA, '2026-09-20', 'Dallas, TX (BCG Fest, Sun 9:00)', 'USA'), at2(NA, '2026-09-20', 'Dallas, TX (BCG Fest, Sun 9:45)', 'USA'),
      ...many(NA, [['2026-11-08', 'Pomona, CA', 'USA'], ['2026-11-14', 'Niagara Falls, ON', 'Canada'], ['2026-11-14', 'Knoxville, TN', 'USA'], ['2026-11-22', 'Oklahoma City, OK', 'USA']]),
      ...many(EU, [['2026-10-04', 'London', 'UK'], ['2026-11-07', 'Utrecht', 'Netherlands'], ['2026-11-08', 'Porto', 'Portugal'], ['2026-11-15', 'Bordeaux', 'France'], ['2026-11-22', 'Bristol', 'UK'], ['2026-11-29', 'Elche', 'Spain']]),
      ...many(OC, [['2026-11-07', 'Sydney', 'Australia']]),
      ...many(LA, [['2026-10-25', 'Monterrey', 'Mexico'], ['2026-11-14', 'São Paulo', 'Brazil']]),
    ],
    prizeTiers: [
      { label: 'Top 2 (2nd and Champion)', playersPerEvent: 2, items: one('UNCUT_EB-03') },
      { label: 'Top 64', playersPerEvent: 64, items: one('OP13-002_egb26') },
      { label: 'Top 16', playersPerEvent: 16, items: one('OP11-040_egb26') },
      { label: 'Top 8', playersPerEvent: 8, items: one('OP14-033_egb26') },
      { label: 'Top 4', playersPerEvent: 4, items: one('EB02-006_serial') },
    ],
  },
  {
    id: 'egb-store-may-2026', name: 'Extra Grand Battle for Stores 2026 May', kind: 'Extra Grand Battle',
    url: 'https://en.onepiece-cardgame.com/events/2026/extra-grand-battle-may/', collectedOn: '2026-12-03',
    notes: ['Held at stores, May 15–31, 2026 (32-player events). The official site doesn\'t say how many stores ran it, so the count is unknown.', egbStoreEstimate.note],
    estimate: egbStoreEstimate,
    locations: [], storeEventPeriod: { from: '2026-05-15', to: '2026-05-31' },
    prizeTiers: [
      { label: 'Top 4', playersPerEvent: 4, items: one('OP14-033_egb-store') },
      { label: 'Champion', playersPerEvent: 1, items: one('EB02-006_serial') },
    ],
  },
  {
    id: 'egb-store-sep-2026', name: 'Extra Grand Battle for Stores 2026 September–October', kind: 'Extra Grand Battle',
    url: 'https://en.onepiece-cardgame.com/events/extra-battle-sep-2026.html', collectedOn: '2026-12-03',
    notes: ['Held at stores, September 25 – October 11, 2026 (32-player events). The official site doesn\'t say how many stores ran it, so the count is unknown.'],
    locations: [], storeEventPeriod: { from: '2026-09-25', to: '2026-10-11' },
    prizeTiers: [
      { label: 'Champion', playersPerEvent: 1, items: one('OP14-033_egb-store') },
    ],
  },
)

import { olderEvents } from './events-older.ts'
events.push(...olderEvents)

// Store Championships (North America and Europe). The site doesn't publish how many stores ran one,
// so these lines can't be counted: the cards they give show as "at least".
const SC = 'https://en.onepiece-cardgame.com/events/'
const scNote = 'The official site does not list how many stores held one, so these prizes are not in the counted total. They are shown as a separate estimate.'
const scEstimate = { events: 250, low: 130, high: 300, note: 'Estimate: about 250 events per round (range 130-300). The low end scales the known Greece count (6 events, 1 of 22 North America/Europe Regionals, so 6 × 22 = 130); the central figure is set higher on the owner\'s judgement.' }
events.push(
  { id: 'storecs-apr-2025', name: 'CS25-26 Store Championship April (Season 1)', kind: 'Store Championship', estimate: scEstimate, url: SC + '2025/championship/store_championship_april.php', collectedOn: '2026-12-03',
    notes: [scNote, scEstimate.note], locations: [], storeEventPeriod: { from: '2025-04-01', to: '2025-04-30' },
    prizeTiers: [
      { label: 'Top 2', playersPerEvent: 2, items: set('EB01-043_F25', 'OP07-021_F25', 'OP09-106_F25', 'P-078_F25') },
      { label: 'Champion', playersPerEvent: 1, items: one('OP09-076_rs1-25') },
    ] },
  { id: 'storecs-sep-2025', name: 'CS25-26 Store Championship September (Season 2)', kind: 'Store Championship', estimate: scEstimate, url: SC + '2025/championship/store_championship_september.php', collectedOn: '2026-12-03',
    notes: [scNote, scEstimate.note], locations: [], storeEventPeriod: { from: '2025-09-01', to: '2025-09-30' },
    prizeTiers: [
      { label: '2nd Place', playersPerEvent: 1, items: set('EB01-003_F25B', 'OP07-047_F25B', 'P-085_F25B', 'P-089_F25B') },
      { label: 'Champion', playersPerEvent: 1, items: one('OP09-009_rs2-25') },
    ] },
  { id: 'storecs-apr-2026', name: 'CS26-27 Store Championship April (Season 1)', kind: 'Store Championship', estimate: scEstimate, url: SC + '2026/championship/store_championship_april.php', collectedOn: '2026-12-03',
    notes: [scNote, scEstimate.note], locations: [], storeEventPeriod: { from: '2026-04-03', to: '2026-04-30' },
    prizeTiers: [
      { label: 'Top 2', playersPerEvent: 2, items: set('OP07-113_F1', 'OP12-071_F', 'OP12-089_F', 'ST12-003_F') },
      { label: 'Champion', playersPerEvent: 1, items: one('OP14-120_rs1') },
    ] },
  { id: 'storecs-oct-2026', name: 'CS26-27 Store Championship October (Season 2)', kind: 'Store Championship', estimate: scEstimate, url: SC + 'storecs_october.html', collectedOn: '2026-12-03',
    notes: [scNote, scEstimate.note, 'Tiers depend on store size: Top 2 / Winner at 32-64 players, Top 4 / Top 2 at 128, Top 8 / Top 4 at 256. The 32-64 player tiers are shown.'], locations: [], storeEventPeriod: { from: '2026-10-01', to: '2026-10-31' },
    prizeTiers: [
      { label: 'Top 2', playersPerEvent: 2, items: set('OP07-015_F', 'OP08-047_F', 'OP14-026_F', 'OP14-107_F') },
      { label: 'Winner', playersPerEvent: 1, items: one('OP15-109_rs2') },
    ] },
)

// Championship Finals 2023 and 2024. Random packs (event, celebration, top player packs) are shown separately in packs.ts.
const CS24 = ['OP01-077', 'OP05-102', 'OP06-025', 'OP06-092', 'OP07-064', 'OP08-020']
const trophies = (card: string) => (['1st', '2nd', '3rd'] as const).map(p => ({ label: `${p} Place`, playersPerEvent: 1, items: one(`${card}_${p}`) }))
const cs24Tiers = (half: 'a' | 'b') => [
  { label: 'Top 8', playersPerEvent: 8, items: one(`UNCUT_CS2024${half}`) },
  { label: 'Top 16', playersPerEvent: 16, items: CS24.map(c => ({ printingId: `${c}_CSF24${half}`, copiesPerPlayer: 1 })) },
  { label: 'Top 8', playersPerEvent: 8, items: CS24.map(c => ({ printingId: `${c}_CSF24${half}`, copiesPerPlayer: 2 })) },
  { label: '2nd-4th Place', playersPerEvent: 3, items: CS24.map(c => ({ printingId: `${c}_CSF24${half}`, copiesPerPlayer: 2 })) },
  { label: 'Champion', playersPerEvent: 1, items: CS24.map(c => ({ printingId: `${c}_CSW24${half}`, copiesPerPlayer: 2 })) },
  ...trophies('OP04-112'),
]
const f24note = 'Prize tiers stack: the Top 8 also get the Top 16 prizes, and 2nd-4th place also get the Top 8 and Top 16 prizes. The random packs (including the Top Players Packs) are shown separately as equal-odds estimates. The page says prizes may differ by region; the same line-up is assumed everywhere.'
events.push(
  { id: 'finals-2023', name: 'Championship 2023 Finals', kind: 'Finals', url: SC + '2023/championship/finals.php', collectedOn: '2026-12-03',
    notes: ['One Finals per region. The trophy cards and the Uncut Sheet are counted here; the random packs (including the Top Players Packs) are shown separately as equal-odds estimates.'],
    locations: [loc('2024-01-27', 'Los Angeles, CA (BCG Fest)', 'USA', NA), loc('2024-01-20', 'Utrecht', 'Netherlands', EU), loc('2024-01-27', 'Santiago', 'Chile', LA), loc('2024-01-26', 'Bundoora, VIC', 'Australia', OC)],
    prizeTiers: [{ label: 'Top 16', playersPerEvent: 16, items: one('UNCUT_OP-05') }, ...trophies('ST04-003')] },
  { id: 'finals-2024-a', name: 'Championship 2024 Finals (Sept – Oct)', kind: 'Finals', url: SC + '2024/championship/finals.php', collectedOn: '2026-12-03',
    notes: [f24note],
    locations: [loc('2024-09-14', 'Dallas, TX (BCG Fest)', 'USA', NA), loc('2024-09-07', 'Liverpool', 'UK', EU), loc('2024-10-12', 'Rungis', 'France', EU), loc('2024-10-26', 'Segrate', 'Italy', EU)],
    prizeTiers: cs24Tiers('a') },
  { id: 'finals-2024-b', name: 'Championship 2024 Finals (Dec – Jan)', kind: 'Finals', url: SC + '2024/championship/finals.php', collectedOn: '2026-12-03',
    notes: [f24note],
    locations: [loc('2024-12-07', 'Utrecht (BCG Fest)', 'Netherlands', EU), loc('2025-01-04', 'Orlando, FL (BCG Fest)', 'USA', NA), loc('2025-01-25', 'Docklands, VIC', 'Australia', OC), loc('2025-01-11', 'Mexico City', 'Mexico', LA)],
    prizeTiers: cs24Tiers('b') },
)

// Championship 26-27 Finals. Tiers stack (the Top 8 also get the Top 16 prizes).
const CS26 = ['EB02-054', 'OP10-032', 'OP11-012', 'OP13-046', 'OP13-067', 'OP13-087']
events.push(
  { id: 'finals-s1-26-27', name: 'Championship 26-27 Finals Season 1', kind: 'Finals', url: SC + '26-27_Finals_Season_1.html', collectedOn: '2026-12-04',
    notes: ['Three Finals: Santiago (Aug 15-16), Utrecht (Sept 5-6) and Dallas (Sept 18-19, 2026). Random packs are shown separately as equal-odds estimates. The 4th place Finalist Card Set line is counted for all of the Top 4.'],
    locations: [loc('2026-08-15', 'Santiago', 'Chile', LA), loc('2026-09-05', 'Utrecht (BCG Fest)', 'Netherlands', EU), loc('2026-09-18', 'Dallas, TX (BCG Fest)', 'USA', NA)],
    prizeTiers: [
      { label: 'Top 8', playersPerEvent: 8, items: [{ printingId: 'JUMBO_OP13-001', copiesPerPlayer: 2 }] },
      { label: 'Top 16', playersPerEvent: 16, items: CS26.map(c => ({ printingId: `${c}_CS26F1`, copiesPerPlayer: 1 })) },
      { label: 'Top 8', playersPerEvent: 8, items: CS26.map(c => ({ printingId: `${c}_CS26F1`, copiesPerPlayer: 1 })) },
      { label: 'Top 4', playersPerEvent: 4, items: CS26.map(c => ({ printingId: `${c}_CS26F1`, copiesPerPlayer: 2 })) },
      { label: 'Champion', playersPerEvent: 1, items: CS26.map(c => ({ printingId: `${c}_CS26C1`, copiesPerPlayer: 1 })) },
      ...trophies('OP14-069'),
    ] },
  { id: 'finals-s2-26-27', name: 'Championship 26-27 Finals Season 2', kind: 'Finals', url: SC + '26-27_Finals_Season_2.html', collectedOn: '2026-12-04',
    notes: ['Upcoming: Orlando (Jan 9-10), London (Jan 16-17), Melbourne (Jan 22-24) and Puebla (Jan 30-31, 2027). The Finalist and Winner Card Set Vol.2 cards are not shown on the page yet, so only the trophy cards and the Jumbo Card are counted.'],
    locations: [loc('2027-01-09', 'Orlando, FL', 'USA', NA), loc('2027-01-16', 'London', 'UK', EU), loc('2027-01-22', 'Docklands, VIC', 'Australia', OC), loc('2027-01-30', 'Puebla', 'Mexico', LA)],
    prizeTiers: [{ label: 'Top 8', playersPerEvent: 8, items: one('JUMBO_OP13-001') }, ...trophies('OP14-069')] },
)

// Red Bull Double DON!! (2026): store qualifiers and the Milwaukee Finals.
const RB = 'https://en.onepiece-cardgame.com/events/2026/red-bull-double-don'
events.push(
  { id: 'redbull-qual-2026', name: 'Red Bull Double DON!! Store Qualifiers', kind: 'Special event', url: RB, collectedOn: '2026-12-04',
    notes: ['Held at stores from Feb 15 to Mar 6, 2026. The page does not say how many stores or players took part, so these are not counted.'],
    locations: [], storeEventPeriod: { from: '2026-02-15', to: '2026-03-06' },
    prizeTiers: [
      { label: 'Participation', playersPerEvent: null, items: one('PRB02-005_rb') },
      { label: 'Top 2', playersPerEvent: 2, items: one('PRB02-005_rb-win') },
    ] },
  { id: 'redbull-finals-2026', name: 'Red Bull Double DON!! Finals', kind: 'Special event', url: RB, collectedOn: '2026-12-04',
    notes: ['One Finals in Milwaukee, WI (April 11, 2026). Tiers stack: each Top tier is given to every player in it.'],
    locations: [loc('2026-04-11', 'Milwaukee, WI', 'USA', NA)],
    prizeTiers: [
      { label: 'Top 128', playersPerEvent: 128, items: one('OP13-016_tc-mar26') },
      { label: 'Top 64', playersPerEvent: 64, items: one('OP13-119_tc-mar26') },
      { label: 'Top 32', playersPerEvent: 32, items: one('PRB02-005_rb-fin') },
      { label: 'Top 16', playersPerEvent: 16, items: one('OP13-118_tc-mar26') },
      { label: 'Top 8', playersPerEvent: 8, items: one('OP12-020_serial') },
      { label: 'Top 2 (2nd and Champion)', playersPerEvent: 2, items: one('UNCUT_OP-13') },
    ] },
)


// Store-level events from the past-events archive. Stores signed up on TCG+ and the site doesn't say how many ran them,
// so their counts stay Unknown, like the other store events.
const storeNote = 'Held at stores. The official site doesn\'t say how many stores ran it, so the count is unknown.'
const one2 = (printingId: string) => [{ printingId, copiesPerPlayer: 1 }]
const ids = (...p: string[]) => p.map(printingId => ({ printingId, copiesPerPlayer: 1 }))
events.push(
  { id: 'stc-aug-2024', name: 'Store Treasure Cup August – September 2024', kind: 'Treasure Cup', url: SC + '2024/store_treasure_cup_aug/', collectedOn: '2026-12-04',
    notes: [storeNote, 'Event packs are random and not counted.'], locations: [], storeEventPeriod: { from: '2024-08-23', to: '2024-09-08' },
    prizeTiers: [{ label: 'Champion', playersPerEvent: 1, items: one2('OP06-093_stc24') }] },
  { id: 'stc-may-2025', name: 'Store Treasure Cup May 2025', kind: 'Treasure Cup', url: SC + '2025/store_treasure_cup_may/', collectedOn: '2026-12-04',
    notes: [storeNote, 'Event packs are random and not counted.'], locations: [], storeEventPeriod: { from: '2025-05-16', to: '2025-05-29' },
    prizeTiers: [{ label: 'Champion', playersPerEvent: 1, items: one2('OP08-067_stc25') }] },
  { id: 'stc-nov-2025', name: 'Store Treasure Cup November 2025', kind: 'Treasure Cup', url: SC + '2025/store_treasure_cup_november/', collectedOn: '2026-12-04',
    notes: [storeNote, '32 or 64-player events. The 32-player tiers are shown (at 64 players the Tashigi goes to the Top 8).'], locations: [], storeEventPeriod: { from: '2025-11-21', to: '2025-11-30' },
    prizeTiers: [{ label: 'Top 4', playersPerEvent: 4, items: one2('OP12-031_stc25') }, { label: 'Champion', playersPerEvent: 1, items: one2('OP13-120_stc25') }] },
  { id: 'stc-mar-2026', name: 'Store Treasure Cup March 2026', kind: 'Treasure Cup', url: SC + '2026/store_treasure_cup_march/', collectedOn: '2026-12-04',
    notes: [storeNote, 'Only Silver and Gold Member stores could run it.'], locations: [], storeEventPeriod: { from: '2026-03-13', to: '2026-03-26' },
    prizeTiers: [{ label: 'Champion', playersPerEvent: 1, items: one2('OP13-119_stc26') }] },
  { id: 'store-regionals-jul-2024', name: 'Championship 2024 Store Regionals (July)', kind: 'Regionals', url: SC + '2024/championship/store_regionals_july.php', collectedOn: '2026-12-04',
    notes: [storeNote, '64-player store events. The Katakuri is assumed to be the same card as the Regionals Top 16 prize.'], locations: [], storeEventPeriod: { from: '2024-07-01', to: '2024-07-31' },
    prizeTiers: [{ label: 'Top 2', playersPerEvent: 2, items: ids('ST03-008_F24', 'P-001_F24', 'P-003_F24', 'P-041_F24') }, { label: 'Champion', playersPerEvent: 1, items: one2('OP03-123_rg24') }] },
  { id: 'store-regionals-oct-2024', name: 'Championship 2024 Store Regionals (October)', kind: 'Regionals', url: SC + '2024/championship/store_regionals_october.php', collectedOn: '2026-12-04',
    notes: [storeNote, '64-player store events. Random event and judge packs are not counted.'], locations: [], storeEventPeriod: { from: '2024-10-01', to: '2024-10-31' },
    prizeTiers: [{ label: 'Top 2', playersPerEvent: 2, items: ids('OP01-015_R24F3', 'OP02-063_R24F3', 'OP06-110_R24F3', 'OP07-091_R24F3') }, { label: 'Champion', playersPerEvent: 1, items: one2('OP05-086_rg24') }] },
  { id: 'storecs-wave1-2023', name: 'Store Championship Wave 1 (2023)', kind: 'Store Championship', url: SC + '2023/championship/store_championship_wave1.php', collectedOn: '2026-12-04',
    notes: [storeNote, 'Participation packs are random and not counted.'], locations: [], storeEventPeriod: { from: '2023-07-07', to: '2023-08-11' },
    prizeTiers: [{ label: 'Winner', playersPerEvent: 1, items: one2('P-001_sc23') }] },
  { id: 'storecs-wave2-2023', name: 'Store Championship Wave 2 (2023)', kind: 'Store Championship', url: SC + '2023/championship/store_championship_wave2.php', collectedOn: '2026-12-04',
    notes: [storeNote, 'Participation packs are random and not counted.'], locations: [], storeEventPeriod: { from: '2023-09-29', to: '2023-10-27' },
    prizeTiers: [{ label: 'Winner', playersPerEvent: 1, items: one2('P-003_sc23') }] },
  { id: 'world-final-2024', name: 'Championship 2024 World Final', kind: 'Finals', url: SC + '2024/championship/world-final.php', collectedOn: '2026-12-04',
    notes: ['One event in Chiba, Japan. The top 3 cards were made in English, Japanese and Simplified Chinese; each player got the language of their region, so only 1 copy of each place exists in total across languages.'],
    locations: [loc('2025-03-16', 'Chiba (Makuhari Messe)', 'Japan', 'Japan')],
    prizeTiers: (['1st', '2nd', '3rd'] as const).map(p => ({ label: `${p} Place`, playersPerEvent: 1, items: one2(`OP07-109_wf24-${p}`) })) },
)

// Flame-Flame Fruit Coliseum. One big event per region, each with its own structure.
const FFC = SC + 'flameflame_Coliseum.html'
const ffStack = 'Elimination prizes stack: a player who reaches the Top 8 of a block also got the Top 16 card, and so on.'
const ffSwiss = (rounds: number, cap: number) => `Phase 1 Swiss lines are estimates, not official counts: they assume the event was full (${cap.toLocaleString('en-US')} players) and that wins follow the usual Swiss spread over ${rounds} Best-of-1 rounds. The real attendance isn't published.`
const ffTop = (label: string, n: number, id: string) => ({ label, playersPerEvent: n, items: one2(id) })
const ffBlocks = [ffTop('Phase 2 Top 16 (16 per block × 4)', 64, 'OP14-060_ff'), ffTop('Phase 2 Top 8 (8 per block × 4)', 32, 'OP15-039_ff'), ffTop('Phase 2 Top 4 (4 per block × 4)', 16, 'OP15-002_ff')]
const ffOpen = (trophy: string) => [
  ffTop('Top 512', 512, 'OP10-022_ff'), ffTop('Top 256', 256, 'OP10-042_ff'), ffTop('Top 128', 128, 'OP13-004_ff'),
  ffTop('Top 64', 64, 'OP14-060_ff'), ffTop('Top 32', 32, 'OP15-039_ff'), ffTop('Top 16', 16, 'OP15-002_ff'), ffTop('Champion', 1, trophy)]
events.push(
  { id: 'ffc-na-2026', name: 'Flame-Flame Fruit Coliseum North America', kind: 'Flame-Flame Fruit', url: SC + 'bcgfest-d-flameflame.html', collectedOn: '2026-12-04',
    notes: ['BCG Fest Dallas, Sept 19-20, 2026. One registration, capacity 5,000, run in 4 blocks: 6 Swiss rounds, then the Top 32 of each block play single elimination, then the 4 block champions play off.', ffSwiss(6, 5000), 'Swiss prizes are not cumulative, but each win level includes the cards below it: 3+ wins Law, 5+ wins Usopp, 6 wins Sabo.', ffStack],
    locations: [loc('2026-09-19', 'Dallas, TX (BCG Fest)', 'USA', NA)],
    prizeTiers: [ffTop('Phase 1: 3+ wins (estimate, 42/64 of 5,000)', 3281, 'OP10-022_ff'), ffTop('Phase 1: 5+ wins (estimate, 7/64 of 5,000)', 547, 'OP10-042_ff'), ffTop('Phase 1: 6 wins (estimate, 1/64 of 5,000)', 78, 'OP13-004_ff'), ...ffBlocks, ffTop('Champion', 1, 'TROPHY_ff-na')] },
  { id: 'ffc-eu-2026', name: 'Flame-Flame Fruit Coliseum Europe', kind: 'Flame-Flame Fruit', url: SC + 'bcgfest-u-flameflame.html', collectedOn: '2026-12-04',
    notes: ['BCG Fest Utrecht, Sept 4, 2026. One registration, capacity 4,096 in 4 blocks of 1,024: 5 Swiss rounds, then the Top 32 of each block play single elimination, then the 4 block champions play off.', ffSwiss(5, 4096), 'Swiss prizes are not cumulative, but each win level includes the cards below it: 3+ wins Law, 4+ wins Usopp, 5 wins Sabo.', ffStack],
    locations: [loc('2026-09-04', 'Utrecht (BCG Fest)', 'Netherlands', EU)],
    prizeTiers: [ffTop('Phase 1: 3+ wins (estimate, 16/32 of 4,096)', 2048, 'OP10-022_ff'), ffTop('Phase 1: 4+ wins (estimate, 6/32 of 4,096)', 768, 'OP10-042_ff'), ffTop('Phase 1: 5 wins (estimate, 1/32 of 4,096)', 128, 'OP13-004_ff'), ...ffBlocks, ffTop('Champion', 1, 'TROPHY_ff-eu')] },
  { id: 'ffc-la-2027', name: 'Flame-Flame Fruit Coliseum Latin America', kind: 'Flame-Flame Fruit', url: FFC, collectedOn: '2026-12-04',
    notes: ['Upcoming: Puebla, Mexico, Jan 30-31, 2027. Not split into blocks; prizes go by final standing down to the Top 512.', 'Tiers stack (the Top 256 also get the Top 512 card). The counts assume at least 512 players.'],
    locations: [loc('2027-01-30', 'Puebla', 'Mexico', LA)],
    prizeTiers: ffOpen('TROPHY_ff-la') },
  { id: 'ffc-oc-2027', name: 'Flame-Flame Fruit Coliseum Oceania', kind: 'Flame-Flame Fruit', url: FFC, collectedOn: '2026-12-04',
    notes: ['Upcoming: Marvel Stadium, Docklands VIC, Jan 22-24, 2027. Not split into blocks; prizes go by final standing down to the Top 512.', 'Tiers stack (the Top 256 also get the Top 512 card). The counts assume at least 512 players.'],
    locations: [loc('2027-01-22', 'Docklands, VIC', 'Australia', OC)],
    prizeTiers: ffOpen('TROPHY_ff-oc') },
)

// Convention and team events where a card we already track was also given.
const sideChopper = 'Side events (64-player, Best-of-1). The Champion of each side event got the ST01-006 Chopper Alt-Art from Treasure Cup February 2023.'
events.push(
  { id: 'ukge-2023-side', name: 'UK Games Expo 2023 Side Events', kind: 'Side event', url: SC + '2023/uk_games_expo/', collectedOn: '2026-12-04',
    notes: [sideChopper, 'Two side events, both on June 4, 2023 (10AM and 1PM). Random event packs are not counted.'],
    locations: [loc('2023-06-04', 'Birmingham (UK Games Expo, 10AM)', 'UK', EU), loc('2023-06-04', 'Birmingham (UK Games Expo, 1PM)', 'UK', EU)],
    prizeTiers: [{ label: 'Side event Champion', playersPerEvent: 1, items: one2('ST01-006_tc23') }] },
  { id: 'pax-aus-2023-side', name: 'PAX Aus 2023 Side Events', kind: 'Side event', url: SC + '2023/pax_aus_2023/', collectedOn: '2026-12-04',
    notes: [sideChopper, 'Melbourne, Oct 6-8, 2023. The page doesn\'t say how many side events ran, so the count is unknown.'],
    locations: [], storeEventPeriod: { from: '2023-10-06', to: '2023-10-08' },
    prizeTiers: [{ label: 'Side event Champion', playersPerEvent: 1, items: one2('ST01-006_tc23') }] },
  { id: '3on3-2023-side', name: '3on3 Cup 2023 Side Events', kind: 'Side event', url: SC + '2023/3on3/', collectedOn: '2026-12-04',
    notes: [sideChopper, 'Run at the 3on3 Cups in Peoria, Monroeville, Greenville and Los Angeles (Aug – Dec 2023). The page doesn\'t say how many side events ran, so the count is unknown.'],
    locations: [], storeEventPeriod: { from: '2023-08-26', to: '2023-12-16' },
    prizeTiers: [{ label: 'Side event Champion', playersPerEvent: 1, items: one2('ST01-006_tc23') }] },
  { id: 'pax-aus-2025-tc', name: 'PAX Aus 2025 Treasure Cups', kind: 'Treasure Cup', url: SC + '2025/pax_australia_2025/', collectedOn: '2026-12-04',
    notes: ['TAK Games ran Treasure Cup August 2025 tournaments at PAX Aus, Melbourne, Oct 10-12, 2025. The page only lists the OP11-119 Koby as the prize and doesn\'t say how many tournaments ran, so the count is unknown. The Top 8 tier is assumed, as at the other Treasure Cup August 2025 events.'],
    locations: [], storeEventPeriod: { from: '2025-10-10', to: '2025-10-12' },
    prizeTiers: [{ label: 'Top 8', playersPerEvent: 8, items: one2('OP11-119_tc25') }] },
  { id: 'deck-limited-2022', name: 'Deck Limited Battles (2022)', kind: 'Special event', url: SC + '2022/officialevents/deck_limited_battles.php', collectedOn: '2026-12-04',
    notes: ['Online tournaments for the Super Pre-Release starter decks, run by 7 organizers (Oct 29 – Nov 12, 2022). The 2nd place and Champion of each got the serial-numbered Monkey.D.Luffy (ST01-001, numbered out of 700).'],
    locations: [loc('2022-10-30', 'Online (Core TCG)', 'USA', NA), loc('2022-11-12', 'Online (Play!TCG)', 'USA', NA), loc('2022-11-05', 'Online (PPG)', 'USA', NA),
      loc('2022-11-05', 'Online (Raid\'n\'Trade)', 'Europe', EU), loc('2022-10-29', 'Online (Raid\'n\'Trade)', 'Europe', EU), loc('2022-10-29', 'Online (TAK Games)', 'Australia', OC), loc('2022-10-30', 'Online (Coqui)', 'Latin America', LA)],
    prizeTiers: [{ label: 'Top 2', playersPerEvent: 2, items: one('ST01-001_serial') }] },
  { id: '3on3-2023', name: '3on3 Cup 2023', kind: 'Special event', url: SC + '2023/3on3/', collectedOn: '2026-12-04',
    notes: ['Team event for 3-player teams at 12 venues (Aug – Dec 2023). Prizes are per player. The Top 64 / Top 16 / Top 6 tiers are read as teams (3 players each) and assumed full at every venue, so these are upper counts. Tiers stack, and the 2nd place team gets the Top Prize cards again plus the serial card.'],
    locations: [
      ...many(NA, [['2023-08-26', 'Peoria, IL', 'USA'], ['2023-09-09', 'Monroeville, PA', 'USA'], ['2023-10-07', 'Greenville, SC', 'USA'], ['2023-12-16', 'Los Angeles, CA', 'USA']]),
      ...many(OC, [['2023-09-30', 'Bundoora, VIC', 'Australia'], ['2023-11-04', 'Brisbane, QLD', 'Australia']]),
      ...many(EU, [['2023-09-16', 'Glasgow', 'UK'], ['2023-11-04', 'Lyon', 'France'], ['2023-12-16', 'Créteil', 'France'], ['2023-12-16', 'Hannover', 'Germany']]),
      ...many(LA, [['2023-10-01', 'Naucalpan de Juárez', 'Mexico'], ['2023-10-14', 'Santiago', 'Chile']]),
    ],
    prizeTiers: [
      { label: 'Top 64 teams (3 players each)', playersPerEvent: 192, items: one('ST01-006_3on3') },
      { label: 'Top 16 teams (3 players each)', playersPerEvent: 48, items: one('ST01-002_3on3') },
      { label: 'Top 6 teams (3 players each)', playersPerEvent: 18, items: one('ST01-013_3on3') },
      { label: '2nd Place team (3 players)', playersPerEvent: 3, items: ['ST01-006_3on3', 'ST01-002_3on3', 'ST01-013_3on3', 'ST01-001_serial'].map(printingId => ({ printingId, copiesPerPlayer: 1 })) },
      { label: 'Champion team (3 players)', playersPerEvent: 3, items: ['ST01-006_3on3-win', 'ST01-002_3on3-win', 'ST01-013_3on3-win', 'ST01-001_serial'].map(printingId => ({ printingId, copiesPerPlayer: 1 })) },
    ] },
  { id: 'pirates-league-shop-2026', name: 'Pirates League: Official Shop Edition 2026', kind: 'Special event', url: SC + '02_361.html', collectedOn: '2026-12-04',
    notes: ['Official Shops in the US each sent a 3-player crew to online team battles (Sept – Nov 2026). Prizes went to each player. Only the serial card for the Final winners is counted; the earlier rounds also gave Regionals alt-arts and Finalist Card Sets, but the bracket size isn\'t published.', 'The Final date isn\'t published; it is placed in November 2026.'],
    locations: [loc('2026-11-01', 'Online (US Official Shops)', 'USA', NA)],
    prizeTiers: [{ label: 'Final winners (3 players)', playersPerEvent: 3, items: one('EB02-006_serial') }] },
  { id: 'pirates-league-2025', name: 'Pirates League Three Captains Battle 2025', kind: 'Special event', url: SC + '2025/pirates-league/3captains-supportcrew.php', collectedOn: '2026-12-04',
    notes: ['Store teams battled at BCG Fest Dallas on Sept 21, 2025. Prizes went to every team member: the 3 Captains and their Support Crew. Only the 3 Captains per team are counted, because the Support Crew size isn\'t published, so the real numbers are higher.', 'Tiers stack: the Top 16 teams also got the Top 32 prizes.'],
    locations: [loc('2025-09-21', 'Dallas, TX (BCG Fest)', 'USA', NA)],
    prizeTiers: [
      { label: 'Top 32 teams (3 Captains each)', playersPerEvent: 96, items: ids('EB01-003_F25B', 'OP07-047_F25B', 'P-085_F25B', 'P-089_F25B', 'OP05-076_pl25') },
      { label: 'Top 16 teams (3 Captains each)', playersPerEvent: 48, items: one2('OP09-013_rs2-25') },
      { label: 'Winner team (3 Captains)', playersPerEvent: 3, items: one2('OP09-004_rs2-25') },
    ] },
)

// World Finals 2023 and 25-26. Only the top 3 trophy cards are counted.
const wfLang = 'The top 3 cards were made in English, Japanese and Simplified Chinese; each player got the language of their region, so only 1 copy of each place exists in total across languages.'
events.push(
  { id: 'world-final-2023', name: 'Championship 2023 World Final', kind: 'Finals', url: 'https://asia-en.onepiece-cardgame.com/events/2023/officialevents/championship/world-final.php', collectedOn: '2026-12-04',
    notes: ['One event at Makuhari Messe, Chiba, Japan, March 3, 2024. Only listed on the Asia site.', wfLang],
    locations: [loc('2024-03-03', 'Chiba (Makuhari Messe)', 'Japan', 'Japan')],
    prizeTiers: (['1st', '2nd', '3rd'] as const).map(p => ({ label: `${p} Place`, playersPerEvent: 1, items: one2(`OP05-119_wf23-${p}`) })) },
  { id: 'world-final-25-26', name: 'Championship 25-26 World Final', kind: 'Finals', url: SC + '2025/championship/world-final.php', collectedOn: '2026-12-04',
    notes: ['One event in Japan on March 15, 2026 (livestream only, no public entry). The trophy cards are serial numbered 001/001.'],
    locations: [loc('2026-03-15', 'Japan (stream only)', 'Japan', 'Japan')],
    prizeTiers: (['1st', '2nd', '3rd'] as const).map(p => ({ label: `${p} Place`, playersPerEvent: 1, items: one2(`WF25_${p}`) })) },
)

// Side events. Prize walls (tickets) and small side tournaments run next to the main events.
// The official pages list what could be won, not how many copies were handed out, so these are labelled estimates:
// each listing at each venue is assumed to give out about 2 copies (range 1 to 4).
const SIDE_PER_VENUE = { mid: 2, low: 1, high: 4 }
const sideBase = (id: string, from?: string, to?: string) => {
  const all = events.find(e => e.id === id)!.locations.filter(l => (!from || l.date >= from) && (!to || l.date < to))
  // One side-event venue-day per venue and date, even when the main event was split into several tournaments.
  const locs = [...new Map(all.map(l => [`${l.date}|${l.city.replace(/\s*\(.*tournament \d+\)$/, '')}`, l])).values()]
  const dates = locs.map(l => l.date).sort()
  return { n: locs.length, dates, period: { from: dates[0], to: dates[dates.length - 1] } }
}
const sideEvent = (id: string, name: string, url: string, baseId: string, cards: string[], extra = '', from?: string, to?: string): EventSeries => {
  const b = sideBase(baseId, from, to)
  const note = `Estimate: listed at the side events of ${b.n} ${b.n === 1 ? 'venue' : 'venue-days'} × about ${SIDE_PER_VENUE.mid} copies each (range ${SIDE_PER_VENUE.low} to ${SIDE_PER_VENUE.high}). The real number handed out isn't published.`
  return { id, name, kind: 'Side event', url, collectedOn: '2026-12-04', notes: [note, ...(extra ? [extra] : [])], locations: [], storeEventPeriod: b.period,
    estimate: { events: b.n * SIDE_PER_VENUE.mid, low: b.n * SIDE_PER_VENUE.low, high: b.n * SIDE_PER_VENUE.high, note, dates: b.dates },
    prizeTiers: [{ label: 'Side event prize (per copy)', playersPerEvent: 1, items: ids(...cards) }] }
}
// Prize walls, by ticket price (per the site owner, using the Finals 25-26 Season 2 wall as the guide):
// lower tier (alt-arts, single promos, Regional Finalist Card Sets) at most 4 per venue-day;
// high tier (serials, Top Player Packs, playmats, jumbo cards, uncut sheets) at most 1 per venue-day.
const WALL_LOW = { mid: 4, low: 2, high: 4 }
const wallEvent = (id: string, name: string, url: string, baseId: string, cards: string[], extra = '', from?: string, to?: string): EventSeries[] => {
  const b = sideBase(baseId, from, to)
  const days = `${b.n} ${b.n === 1 ? 'venue-day' : 'venue-days'}`
  const isHi = (c: string) => c.endsWith('_serial') || c.startsWith('JUMBO_')
  const lowCards = cards.filter(c => !isHi(c)), hiCards = cards.filter(isHi)
  const hiKinds = [hiCards.some(c => c.endsWith('_serial')) && 'serial', hiCards.some(c => c.startsWith('JUMBO_')) && 'jumbo'].filter(Boolean).join(' and ')
  const base = { kind: 'Side event' as const, url, collectedOn: '2026-12-04', locations: [], storeEventPeriod: b.period }
  const out: EventSeries[] = []
  if (lowCards.length) {
    const note = `Estimate: lower-tier prize wall item, at most ${WALL_LOW.high} copies per venue-day, at ${days}: about ${WALL_LOW.mid} each (range ${WALL_LOW.low} to ${WALL_LOW.high}). The real number handed out isn't published.`
    out.push({ ...base, id, name, notes: [note, wallNote, ...(extra ? [extra] : [])],
      estimate: { events: b.n * WALL_LOW.mid, low: b.n * WALL_LOW.low, high: b.n * WALL_LOW.high, note, dates: b.dates },
      prizeTiers: [{ label: 'Prize wall, lower tier (up to 4 per venue)', playersPerEvent: 1, items: ids(...lowCards) }] })
  }
  if (hiCards.length) {
    const note = `Estimate: high-tier prize wall item (${hiKinds} card), at most 1 copy per venue-day, at ${days}. The real number handed out isn't published.`
    out.push({ ...base, id: id + '-serial', name: name + ` (${hiKinds} cards)`, notes: [note, wallNote],
      estimate: { events: b.n, low: b.n, high: b.n, note, dates: b.dates },
      prizeTiers: [{ label: 'Prize wall, high tier (1 per venue)', playersPerEvent: 1, items: ids(...hiCards) }] })
  }
  return out
}
const set4 = (suffix: string, nums: string[]) => nums.map(n => `${n}_${suffix}`)
const F24v2 = ['ST03-008_F24', 'P-001_F24', 'P-003_F24', 'P-041_F24']
const F25s1 = set4('F25', ['EB01-043', 'OP07-021', 'OP09-106', 'P-078'])
const F25s2 = set4('F25B', ['EB01-003', 'OP07-047', 'P-085', 'P-089'])
const F24v3 = set4('R24F3', ['OP01-015', 'OP02-063', 'OP06-110', 'OP07-091'])
const RF26a = ['OP07-113_F1', 'OP12-071_F', 'OP12-089_F', 'ST12-003_F']
const RF26b = ['OP14-026_F', 'OP08-047_F', 'OP14-107_F', 'OP07-015_F']
const wallNote = 'Prize wall: players earn tickets in side events and exchange them for prizes.'
const champNote = 'Side tournament: the Champion of each side event got the card. Venues usually ran more than one side event.'
events.push(
  sideEvent('side-rg-2023-w1', 'Side events: 2023 Offline Regionals (Apr – Jul)', SC + '2023/championship/offline_regional_wave1.php', 'rg-2023-w1', ['ST01-006_tc23'], champNote),
  sideEvent('side-rg-2023-w2', 'Side events: 2023 Offline Regionals (Aug – Sep)', SC + '2023/championship/offline_regional_wave2.php', 'rg-2023-w2', ['ST01-006_tc23'], champNote),
  sideEvent('side-rg-2023-w3', 'Side events: 2023 Offline Regionals (Oct – Dec)', SC + '2023/championship/offline_regional_wave3.php', 'rg-2023-w3', ['OP02-008_rg23'], champNote),
  sideEvent('side-tc-feb-2023', 'Side events: Treasure Cup February 2023', SC + '2023/officialevents/treasure_cup_february.php', 'tc-feb-2023', ['ST01-006_tc23'], champNote),
  ...wallEvent('side-rg-25-26-s1', 'Side event prize wall: Regionals 25-26 Season 1', SC + '2025/championship/offline_regional_season1_side.php', 'rg-25-26-s1',
    ['OP03-112_rg24', 'OP09-050_rs1-25', 'ST18-003_tc25', 'OP09-076_rs1-25', ...F24v2, ...F25s1]),
  ...wallEvent('side-rg-25-26-s2a', 'Side event prize wall: Regionals 25-26 Season 2 (before October)', SC + '2025/championship/offline_regional_season2_side.php', 'regionals-s2-25-26',
    ['OP11-119_tc25', 'OP03-112_rg24', 'OP09-013_rs2-25', 'OP09-009_rs2-25', ...F24v3, ...F25s2], '', undefined, '2025-10-01'),
  ...wallEvent('side-rg-25-26-s2b', 'Side event prize wall: Regionals 25-26 Season 2 (from October)', SC + '2025/championship/offline_regional_season2_side.php', 'regionals-s2-25-26',
    ['EB01-048_tc25', 'OP03-112_rg24', 'OP09-013_rs2-25', 'OP09-009_rs2-25', ...F24v3, ...F25s2], 'The Koby was swapped for the Laboon from November; October venues are counted with the Laboon.', '2025-10-01'),
  ...wallEvent('side-finals-25-26-s1', 'Side event prize wall: Finals 25-26 Season 1', SC + '2025/championship/finals_season1.php', 'finals-s1-25-26',
    ['ST10-013_rg24', 'OP03-112_rg24', 'OP02-098_tc24', 'ST12-008_tc24', 'EB01-006_tc24', 'OP09-050_rs1-25', 'EB01-048_tc25', ...F25s1, 'ST01-001_serial', 'OP01-120_serial', 'OP07-119_serial', 'JUMBO_OP09-061'], 'Uncut sheets are estimated separately (1 per side event). The serial cards (ST01-001 Luffy, ST01-120 Shanks, OP07-119 Ace) were 180-ticket prizes; they and the Jumbo Card are shown separately at 1 per venue-day.'),
  ...wallEvent('side-finals-25-26-s2', 'Side event prize wall: Finals 25-26 Season 2', SC + '2025/championship/finals_season2.php', 'finals-s2-25-26',
    ['ST10-013_rg24', 'OP03-112_rg24', 'OP02-098_tc24', 'ST12-008_tc24', 'EB01-006_tc24', 'OP09-050_rs1-25', 'EB01-048_tc25', ...F25s1, ...F25s2, 'ST01-001_serial', 'OP01-120_serial', 'OP07-119_serial', 'OP12-020_serial', 'JUMBO_OP09-061', 'JUMBO_OP13-003'], 'Uncut sheets are estimated separately (1 per side event). The serial cards (ST01-001 Luffy, ST01-120 Shanks, OP07-119 Ace, OP12-020 Zoro) were 100-ticket prizes; they and the 2 Jumbo Cards are shown separately at 1 per venue-day.'),
  ...wallEvent('side-rg-26-27-s1', 'Side event prize wall: Regionals 26-27 Season 1', SC + '2026/championship/regional-season1-side.php', 'regionals-s1-26-27',
    ['ST18-003_tc25', 'OP09-050_rs1-25', 'OP12-015_tc-nov25', 'OP14-112_rs1', ...RF26a]),
  ...wallEvent('side-rg-26-27-s2', 'Side event prize wall: Regionals 26-27 Season 2', SC + 'regional-season2-side.html', 'regionals-s2-26-27',
    ['OP09-050_rs1-25', 'OP02-098_tc24', 'OP01-121_tc24', 'OP15-108_rs2', ...RF26b]),
  ...wallEvent('side-finals-26-27-s1', 'Side event prize wall: Finals 26-27 Season 1', SC + 'Finals-2026s1-side.html', 'finals-s1-26-27',
    ['OP15-108_rs2', 'OP14-112_rs1', 'OP15-092_tc-aug26', 'OP13-016_tc-mar26', 'OP14-031_tc-may26', 'OP14-120_rs1', 'OP15-109_rs2', 'OP15-113_tc-aug26', 'OP13-119_tc-mar26', 'OP13-108_tc-may26', 'EB02-006_serial', 'OP07-119_serial', 'JUMBO_OP13-001'],
    'Uncut sheets are estimated separately (1 per side event). The serial cards (EB02-006 Yamato, 30 tickets, and OP07-119 Ace, 35 tickets) and the Jumbo Card are shown separately at 1 per venue-day.'),
)
// The PAX Aus 2023 and 3on3 side events get the same per-venue estimate.
for (const [id, n] of [['pax-aus-2023-side', 3], ['3on3-2023-side', 4]] as const) {
  const e = events.find(x => x.id === id)!
  const note = `Estimate: ${n} ${id.startsWith('pax') ? 'event days' : 'venues'} × about ${SIDE_PER_VENUE.mid} side events each (range ${SIDE_PER_VENUE.low} to ${SIDE_PER_VENUE.high}).`
  e.estimate = { events: n * SIDE_PER_VENUE.mid, low: n * SIDE_PER_VENUE.low, high: n * SIDE_PER_VENUE.high, note }
  e.notes = [...(e.notes ?? []), note]
}

// Uncut sheets on the Finals side event prize walls: 1 of each sheet per side event venue-day (per the site owner).
const uncutSide = (id: string, name: string, url: string, baseId: string, sheets: string[]): EventSeries => {
  const b = sideBase(baseId)
  const note = `Estimate: 1 of each uncut sheet per side event, at ${b.n} ${b.n === 1 ? 'venue-day' : 'venue-days'}.`
  return { id, name, kind: 'Side event', url, collectedOn: '2026-12-04', notes: [note, wallNote], locations: [], storeEventPeriod: b.period,
    estimate: { events: b.n, low: b.n, high: b.n, note, dates: b.dates },
    prizeTiers: [{ label: 'Side event prize wall (1 per side event)', playersPerEvent: 1, items: ids(...sheets) }] }
}
const UNCUT2526 = ['UNCUT_OP-08', 'UNCUT_OP-09', 'UNCUT_OP-10', 'UNCUT_OP-11']
events.push(
  uncutSide('side-uncut-finals-25-26-s1', 'Side event prize wall: Finals 25-26 Season 1 (uncut sheets)', SC + '2025/championship/finals_season1.php', 'finals-s1-25-26', UNCUT2526),
  uncutSide('side-uncut-finals-25-26-s2', 'Side event prize wall: Finals 25-26 Season 2 (uncut sheets)', SC + '2025/championship/finals_season2.php', 'finals-s2-25-26', UNCUT2526),
  uncutSide('side-uncut-finals-26-27-s1', 'Side event prize wall: Finals 26-27 Season 1 (uncut sheets)', SC + 'Finals-2026s1-side.html', 'finals-s1-26-27', ['UNCUT_OP-13', 'UNCUT_OP14-EB04', 'UNCUT_OP-15']),
)

// Casual store events, added only for their Winner promos. Store counts aren't published, so they're not countable.
const storeWin = (id: string, name: string, url: string, from: string, to: string, items: { printingId: string; copiesPerPlayer: number }[], note: string): EventSeries =>
  ({ id, name, kind: 'Store event', url, collectedOn: '2026-12-04', notes: [note, 'Held at stores; the official site doesn\'t publish how many, so the population is unknown.'],
    locations: [], storeEventPeriod: { from, to }, prizeTiers: [{ label: 'Winner (each store)', playersPerEvent: 1, items }] })
const pack = (ids: string[]) => ids.map(printingId => ({ printingId, copiesPerPlayer: 1 / ids.length }))
events.push(
  storeWin('store-spr-2022', 'Super Pre-Release Event 2022', SC + '2022/officialevents/super_pre-release.php', '2022-09-30', '2022-10-06', one('P-001_spr22'), 'The Winner got the Silver Foil P-001 Luffy; every player got the regular P-001.'),
  storeWin('store-pr-op04', 'OP-04 Pre-Release Tournament', SC + '2023/store_tournament_op04', '2023-09-15', '2023-09-21', one('P-036_pr04'), 'The Winner got the Silver Foil + Gold Stamp P-036 Luffy.'),
  storeWin('store-1st-anniv', '1st Anniversary Tournament', SC + '2023/1st_anniversary_tournament', '2023-12-08', '2023-12-29', one('P-041_1st'), 'The Winner got the Silver Foil + Gold Stamp P-041 Luffy.'),
  storeWin('store-pr-op06', 'OP-06 Pre-Release Tournament', SC + '2024/store_tournament_op06/', '2024-03-08', '2024-03-14', one('P-045_pr06'), 'The Winner got the Silver Foil + Gold Stamp P-045 Zoro.'),
  storeWin('store-ny-2025', '2025 New Year Event', SC + '2025/new_year_event/', '2025-01-17', '2025-02-16', one('ST01-007_ny25'), 'The Winner got the ST01-007 Nami Winner version.'),
  storeWin('store-bdp-st23-28', 'Beginners Deck Party [ST-23]~[ST-28]', SC + '2025/deckbattle_st23-28/', '2025-06-06', '2025-06-27',
    pack(['OP06-101_bdp', 'EB01-027_bdp', 'ST16-005_bdp', 'OP09-002_bdp', 'OP09-069_bdp', 'OP10-085_bdp']), 'The Winner got 1 Winner Pack (1 card, 6 types, silver foil).'),
  storeWin('store-3rd-anniv', '3rd Anniversary Event', SC + '2025/store_tournament_op13/', '2025-10-31', '2025-11-20', ['ST01-012_3rd', 'OP07-053_3rd', 'OP09-027_3rd'].map(printingId => ({ printingId, copiesPerPlayer: 1 })), 'The page lists 3 Silver Foil + Gold Stamp cards under Winner (Luffy, Ace, Sabo).'),
  storeWin('store-heroines-2026', 'Heroines Battle', SC + '2026/heroines-battle/', '2026-02-27', '2026-03-22', pack(['P-111_hb', 'P-112_hb', 'P-113_hb']), 'The Winner got 1 Winner Pack (1 card, 3 types).'),
  storeWin('store-heroines-vol2-2026', 'Heroines Battle Vol.2', SC + 'heroines-battle-vol2.html', '2026-11-06', '2026-12-06', one('EB03-006_hb2'), 'The Winner got the EB03-006 Nami Winner version; every player got the regular participation version.'),
)

// Pre-release winner cards. The official site calls these Release Events from OP-10 on; OP-09, OP-17 and OP-18 launched with an anniversary event.
const releaseWin = (...a: Parameters<typeof storeWin>): EventSeries => ({ ...storeWin(...a), collectedOn: '2026-12-22' })
/** The 4th Anniversary events also gave each store 1 extra Winner Card to hand to any participant. */
const withLucky = (e: EventSeries): EventSeries => ({ ...e, prizeTiers: [...e.prizeTiers, { ...e.prizeTiers[0], label: 'Lucky Prize (1 participant per store)' }] })
events.push(
  releaseWin('store-pr-op02', 'OP-02 Pre-Release Tournament', SC + '2023/store_tournament_op02/', '2023-03-03', '2023-03-09', one('P-025_pr02'), 'The Winner got the Gold Stamp P-025 Smoker; every player got the regular P-025.'),
  releaseWin('store-pr-op03', 'OP-03 Pre-Release Tournament', SC + '2023/store_tournament_op03/', '2023-06-23', '2023-06-29', one('ST01-009_pr03'), 'The Winner got the Silver Foil + Gold Stamp ST01-009 Vivi.'),
  releaseWin('store-pr-op07', 'OP-07 Pre-Release Tournament', SC + '2024/store_tournament_op07/', '2024-06-21', '2024-06-27', one('P-067_pr07'), 'The Winner got the Silver Foil + Gold Stamp P-067 Kid.'),
  releaseWin('store-pr-op08', 'OP-08 Pre-Release Tournament', SC + '2024/store_tournament_op08/', '2024-09-06', '2024-09-12', one('P-071_pr08'), 'The Winner got the Silver Foil + Gold Stamp P-071 Marco.'),
  releaseWin('store-re-st15-20', '[ST-15]~[ST-20] Deck Limited Battle (Release Event)', SC + '2024/deckbattle_st15-20/', '2024-10-25', '2024-11-15',
    pack(['OP02-022_st15re', 'OP02-034_st15re', 'OP03-116_st15re', 'OP07-040_st15re', 'P-045_st15re', 'ST06-006_st15re']), 'The Winner got 1 Winner Pack (1 card, 6 types, silver foil).'),
  releaseWin('store-2nd-anniv', '2nd Anniversary Tournament (OP-09)', SC + '2024/2nd_anniversary_tournament/', '2024-12-06', '2024-12-27',
    ['ST13-001_ann2', 'ST13-002_ann2', 'ST13-003_ann2'].map(printingId => ({ printingId, copiesPerPlayer: 1 })), 'The Winner got a set of 3 Leader cards with the 2nd Anniversary gold stamp (Sabo, Ace, Luffy).'),
  releaseWin('store-re-op10', 'OP-10 Release Event', SC + '2025/store_tournament_op10/', '2025-03-14', '2025-03-20', one('P-084_re10'), 'The Winner got the Silver Foil + Gold Stamp P-084 Buggy.'),
  releaseWin('store-re-op11', 'OP-11 Release Event', SC + '2025/store_tournament_op11/', '2025-05-30', '2025-06-05', one('P-081_re11'), 'The Winner got the Silver Foil + Gold Stamp P-081 Mihawk.'),
  releaseWin('store-re-op12', 'OP-12 Release Event', SC + '2025/store_tournament_op12/', '2025-08-15', '2025-08-21', one('P-092_re12'), 'The Winner got the Silver Foil + Gold Stamp P-092 Koby.'),
  releaseWin('store-re-op14', 'OP14-EB04 Release Event', SC + '2026/store-tournament-op14/', '2026-01-09', '2026-01-15', one('P-096_re14'), 'The Winner got the P-096 Girl Winner version.'),
  releaseWin('store-re-op15', 'OP15-EB04 Release Event', SC + '2026/store-tournament-op15/', '2026-03-27', '2026-04-02', one('P-115_re15'), 'The Winner got the P-115 Boa Hancock Winner version.'),
  releaseWin('store-re-op16', 'OP-16 Release Event', SC + 'store-tournament-op16.html', '2026-06-05', '2026-06-11', one('P-135_re16'), 'The Winner got the P-135 Luffy Winner version.'),
  withLucky(releaseWin('store-4th-anniv-op17', '4th Anniversary Event (OP-17 Release Event)', SC + 'store-tournament-op17.html', '2026-08-21', '2026-09-13', one('P-110_ann4'), 'The Winner got the Silver Foil + Gold Stamp P-110 Luffy. Each store gave 1 more to a participant as a Lucky Prize.')),
  withLucky(releaseWin('store-4th-anniv-op18', '4th Anniversary Event (OP-18 Release Event)', SC + 'store-tournament-op18.html', '2026-11-20', '2026-12-17', one('P-161_ann4'), 'The Winner got the Silver Foil + Gold Stamp P-161 Luffy. Each store gave 1 more to a participant as a Lucky Prize.')),
  releaseWin('store-re-st37-38', 'ST-37 & ST-38 Release Event', SC + 'store-tournament-st37-38.html', '2026-12-18', '2027-01-10', one('OP14-083_st37re'), 'The Winner Pack holds the OP14-083 Ms. Wednesday Winner version.'),
  releaseWin('store-re-eb06', 'EB-06 Release Event', SC + 'store-tournament-eb06.html', '2027-01-29', '2027-02-04', one('EB02-017_eb06re'), 'The Winner gets the Silver Foil + Gold Stamp EB02-017 Nami.'),
)

// Random packs at the Championship Finals, shown as equal-odds estimates (see packs.ts).
events.push(...packEvents(events))
