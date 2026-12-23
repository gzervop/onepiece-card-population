import type { ManualGraded } from './graded-manual.ts'
import type { Category, Color, Printing } from './types'

// SP cards pulled from booster packs: every card with rarity "SP CARD" on the official English
// card list (read 22 Dec 2026), except the 3rd Anniversary gold and silver ones, which are in manga.ts.
// Pictures are Limitless TCG's, each compared with the official one.
// OP01, OP02, EB01, EB02 and PRB01 have none; EB04's are listed under the OP14 and OP15 boxes.
//
// PSA population (English, read 22 Dec 2026) is in each row. PSA files SPs under the set they were
// pulled from, not the set in the card number. PSA lists Ace OP13-119 WANTED misprints separately
// ("Errata", 211 graded); they are not in his count.
//
// Estimated copies: the SPs of one set are assumed to be equally hard to pull, so they share one number.
// Their PSA counts differ a lot (popular characters get graded far more), so the number comes from the
// two most graded SPs of the set, not from each card's own count:
//   copies = average PSA count of the top two x growth x 1.07 / share of those that get graded (50%, range 65%-35%)
// 50% because the most graded prize cards with a known count are mostly 35%-65% graded (manga rares, worth more, use 65%).
// growth projects young sets, with the same curve as manga.ts.
// Cross-check: this gives about 5 to 11 SPs per manga rare in most sets, steady from set to set.
// OP18 is a month old with a handful graded, so it uses OP17's number.
const READ = '2026-12-22'
const IMG = 'https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/one-piece/'

/** Limitless TCG image id (its numbering differs from the official list's), name, category, color, PSA graded, PSA 10, PSA 9, style. */
type Row = [string, string, Category, Color, number, number, number, string?]
interface SpSet { name: string; released: string; sameAs?: string; cards: Row[] }

const SETS: Record<string, SpSet> = {
  OP03: { name: 'Pillars of Strength', released: '2023-06-30', cards: [
    ['OP01-051_p2', 'Eustass"Captain"Kid', 'Character', 'Green', 1114, 887, 193, 'WANTED poster'],
    ['ST01-012_p1', 'Monkey.D.Luffy', 'Character', 'Red', 2189, 1640, 454, 'WANTED poster'],
    ['ST03-009_p1', 'Donquixote Doflamingo', 'Character', 'Blue', 1179, 850, 284, 'WANTED poster'],
    ['ST04-003_p1', 'Kaido', 'Character', 'Purple', 1217, 959, 210, 'WANTED poster'],
  ] },
  OP04: { name: 'Kingdoms of Intrigue', released: '2023-09-22', cards: [
    ['OP01-047_p2', 'Trafalgar Law', 'Character', 'Green', 1833, 1582, 202],
    ['OP01-078_p2', 'Boa Hancock', 'Character', 'Blue', 3379, 2965, 322],
    ['OP02-004_p2', 'Edward.Newgate', 'Character', 'Red', 1366, 1179, 149],
    ['OP02-085_p2', 'Magellan', 'Character', 'Purple', 776, 677, 81],
    ['OP02-099_p3', 'Sakazuki', 'Character', 'Black', 990, 883, 83],
  ] },
  OP05: { name: 'Awakening of the New Era', released: '2023-12-08', cards: [
    ['OP01-016_p4', 'Nami', 'Character', 'Red', 3769, 3452, 255],
    ['OP01-121_p2', 'Yamato', 'Character', 'Green', 2602, 2368, 196],
    ['OP02-120_p2', 'Uta', 'Character', 'Purple', 2687, 2466, 185],
    ['OP03-092_p2', 'Rob Lucci', 'Character', 'Black', 1738, 1612, 102],
    ['OP04-044_p2', 'Kaido', 'Character', 'Blue', 2361, 2161, 162],
    ['OP05-100_p2', 'Enel', 'Character', 'Yellow', 2240, 2049, 165],
  ] },
  OP06: { name: 'Wings of the Captain', released: '2024-03-15', cards: [
    ['OP03-008_p1', 'Buggy', 'Character', 'Red', 1857, 1604, 214],
    ['OP03-114_p2', 'Charlotte Linlin', 'Character', 'Yellow', 1194, 1075, 96],
    ['OP04-024_p2', 'Sugar', 'Character', 'Green', 1157, 1065, 71],
    ['OP04-064_p2', 'Ms. All Sunday', 'Character', 'Purple', 2111, 1925, 160],
    ['OP05-051_p2', 'Borsalino', 'Character', 'Blue', 805, 744, 48],
    ['OP05-091_p2', 'Rebecca', 'Character', 'Black', 1954, 1784, 141],
  ] },
  OP07: { name: '500 Years in the Future', released: '2024-06-28', cards: [
    ['OP01-035_p4', 'Okiku', 'Character', 'Green', 746, 675, 56],
    ['OP01-073_p2', 'Donquixote Doflamingo', 'Character', 'Blue', 1348, 1187, 127],
    ['OP03-003_p1', 'Izo', 'Character', 'Red', 698, 621, 64],
    ['OP03-078_p2', 'Issho', 'Character', 'Black', 686, 622, 46],
    ['OP05-074_p3', 'Eustass"Captain"Kid', 'Character', 'Purple', 1019, 914, 91],
    ['OP06-101_p2', 'O-Nami', 'Character', 'Yellow', 3176, 2804, 300],
  ] },
  OP08: { name: 'Two Legends', released: '2024-09-13', cards: [
    ['OP02-013_p3', 'Portgas.D.Ace', 'Character', 'Red', 2894, 2589, 257],
    ['OP03-112_p2', 'Charlotte Pudding', 'Character', 'Yellow', 2002, 1808, 162],
    ['ST02-007_p4', 'Jewelry Bonney', 'Character', 'Green', 2465, 2184, 228],
    ['ST03-004_p2', 'Gecko Moria', 'Character', 'Blue', 1339, 1182, 128],
    ['ST04-005_p2', 'Queen', 'Character', 'Purple', 1183, 1052, 108],
    ['ST06-006_p4', 'Tashigi', 'Character', 'Black', 1742, 1556, 155],
  ] },
  OP09: { name: 'Emperors in the New World', released: '2024-12-13', cards: [
    ['OP04-119_p2', 'Donquixote Rosinante', 'Character', 'Green', 1227, 1100, 101],
    ['OP05-067_p3', 'Zoro-Juurou', 'Character', 'Purple', 2420, 2177, 196],
    ['OP05-093_p2', 'Rob Lucci', 'Character', 'Black', 1120, 1020, 87],
    ['OP05-119_p3', 'Monkey.D.Luffy', 'Character', 'Purple', 3948, 3485, 367, 'WANTED poster'],
    ['OP07-015_p2', 'Monkey.D.Dragon', 'Character', 'Red', 1403, 1260, 127],
    ['OP07-051_p3', 'Boa Hancock', 'Character', 'Blue', 2416, 2192, 185],
    ['OP08-106_p2', 'Nami', 'Character', 'Yellow', 2718, 2479, 182],
    ['OP09-004_p3', 'Shanks', 'Character', 'Red', 2850, 2521, 273, 'WANTED poster'],
    ['OP09-051_p3', 'Buggy', 'Character', 'Blue', 2436, 2159, 222, 'WANTED poster'],
    ['OP09-093_p3', 'Marshall.D.Teach', 'Character', 'Black', 2485, 2190, 225, 'WANTED poster'],
  ] },
  OP10: { name: 'Royal Blood', released: '2025-03-21', cards: [
    ['EB01-056_p2', 'Charlotte Flampe', 'Character', 'Yellow', 865, 722, 131],
    ['OP07-021_p1', 'Urouge', 'Character', 'Green', 672, 609, 51],
    ['ST12-012_p1', 'Charlotte Pudding', 'Character', 'Blue', 1202, 1061, 115],
    ['ST14-003_p1', 'Sanji', 'Character', 'Black', 1799, 1512, 244],
    ['ST15-002_p1', 'Edward.Newgate', 'Character', 'Red', 2813, 2478, 266],
    ['ST18-001_p1', 'Uso-Hachi', 'Character', 'Purple', 1425, 1263, 137],
  ] },
  OP11: { name: 'A Fist of Divine Speed', released: '2025-06-06', cards: [
    ['EB01-057_p2', 'Shirahoshi', 'Character', 'Yellow', 2323, 1973, 315],
    ['OP06-119_p2', 'Sanji', 'Character', 'Blue', 2592, 2008, 522],
    ['OP07-085_p2', 'Stussy', 'Character', 'Black', 2435, 1854, 532],
    ['OP09-005_p1', 'Silvers Rayleigh', 'Character', 'Red', 1792, 1363, 380],
    ['ST16-004_p1', 'Shanks', 'Character', 'Green', 2613, 1973, 563],
    ['ST18-005_p1', 'Luffy-Tarou', 'Character', 'Purple', 3908, 3112, 694],
  ] },
  OP12: { name: 'Legacy of the Master', released: '2025-08-22', cards: [
    ['OP06-050_p2', 'Tashigi', 'Character', 'Blue', 1636, 1455, 155],
    ['OP09-013_p1', 'Yasopp', 'Character', 'Red', 1495, 1340, 129],
    ['OP09-037_p2', 'Lim', 'Character', 'Green', 1205, 1126, 66],
    ['OP10-082_p2', 'Kuzan', 'Character', 'Black', 1612, 1465, 125],
    ['ST13-011_p2', 'Portgas.D.Ace', 'Character', 'Yellow', 2846, 2535, 250],
    ['ST18-004_p2', 'Zoro-Juurou', 'Character', 'Purple', 3252, 2921, 279],
  ] },
  OP13: { name: 'Carrying on His Will', released: '2025-11-07', cards: [
    ['EB02-028_p1', 'Portgas.D.Ace', 'Character', 'Blue', 2313, 2034, 236],
    ['OP07-111_p2', 'Lilith', 'Character', 'Yellow', 1467, 1298, 140],
    ['OP07-118_p2', 'Sabo', 'Character', 'Black', 1861, 1651, 179],
    ['OP09-009_p3', 'Benn.Beckman', 'Character', 'Red', 1176, 1040, 121],
    ['OP09-118_p3', 'Gol.D.Roger', 'Character', 'Red', 2269, 1989, 228, 'WANTED poster'],
    ['OP09-119_p3', 'Monkey.D.Luffy', 'Character', 'Purple', 3450, 3035, 345],
    ['OP10-030_p2', 'Smoker', 'Character', 'Green', 1427, 1264, 136],
    ['OP13-118_p4', 'Monkey.D.Luffy', 'Character', 'Green', 3260, 2874, 309, 'WANTED poster'],
    ['OP13-119_p4', 'Portgas.D.Ace', 'Character', 'Blue', 3092, 2711, 289, 'WANTED poster'],
    ['OP13-120_p4', 'Sabo', 'Character', 'Black', 2103, 1876, 186, 'WANTED poster'],
  ] },
  OP14: { name: "The Azure Sea's Seven", released: '2026-01-16', cards: [
    ['EB01-003_p3', 'Kid & Killer', 'Character', 'Red', 1613, 1419, 162],
    ['EB01-023_p1', 'Edward Weevil', 'Character', 'Blue', 933, 814, 98],
    ['EB04-039_p1', 'Eustass"Captain"Kid', 'Character', 'Purple', 1581, 1397, 156],
    ['OP06-093_p4', 'Perona', 'Character', 'Black', 1721, 1511, 177],
    ['OP07-046_p2', 'Sengoku', 'Character', 'Blue', 1243, 1085, 137],
    ['OP10-065_p1', 'Sugar', 'Character', 'Purple', 1390, 1233, 127],
    ['OP12-030_p2', 'Dracule Mihawk', 'Character', 'Green', 2051, 1816, 205],
    ['OP14-112_p2', 'Boa Hancock', 'Character', 'Yellow', 3105, 2704, 340],
    ['PRB02-006_p2', 'Roronoa Zoro', 'Character', 'Green', 4117, 3549, 475],
  ] },
  OP15: { name: "Adventure on Kami's Island", released: '2026-04-03', cards: [
    ['EB02-052_p2', 'Enel', 'Character', 'Yellow', 1072, 898, 164],
    ['EB04-003_p1', 'Smoker & Tashigi', 'Character', 'Red', 851, 691, 147],
    ['OP11-106_p3', 'Zeus', 'Character', 'Yellow', 2092, 1862, 207],
    ['OP12-014_p2', 'Boa Hancock', 'Character', 'Red', 2395, 2078, 282],
    ['OP13-031_p1', 'Trafalgar Law', 'Character', 'Green', 1133, 939, 179],
    ['OP13-042_p2', 'Edward.Newgate', 'Character', 'Blue', 1088, 963, 114],
    ['P-105_p1', 'Sabo', 'Character', 'Black', 987, 867, 105],
    ['PRB02-014_p2', 'Sabo', 'Character', 'Black', 1520, 1347, 160],
    ['ST26-005_p1', 'Monkey.D.Luffy', 'Character', 'Purple', 2604, 2234, 332],
  ] },
  OP16: { name: 'The Time of Battle', released: '2026-06-12', cards: [
    ['EB04-054_p1', 'Bartholomew Kuma', 'Character', 'Yellow', 481, 458, 18],
    ['OP10-045_p2', 'Cavendish', 'Character', 'Blue', 293, 277, 10],
    ['OP11-067_p3', 'Charlotte Katakuri', 'Character', 'Purple', 513, 482, 29],
    ['OP14-029_p2', 'Tashigi', 'Character', 'Green', 500, 470, 26],
    ['OP14-084_p2', 'Ms. All Sunday', 'Character', 'Black', 3402, 3167, 189],
    ['ST15-005_p4', 'Portgas.D.Ace', 'Character', 'Red', 1458, 1357, 84],
  ] },
  OP17: { name: "The World's Strongest Warriors", released: '2026-08-28', cards: [
    ['EB04-007_p2', 'Roronoa Zoro', 'Character', 'Red', 868, 770, 85],
    ['OP12-056_p2', 'Monkey.D.Garp', 'Character', 'Blue', 232, 207, 24],
    ['OP13-028_p2', 'Shanks', 'Character', 'Green', 630, 469, 149],
    ['OP14-108_p3', 'Silvers Rayleigh', 'Character', 'Yellow', 233, 213, 18],
    ['OP16-098_p2', 'Yamato', 'Character', 'Black', 442, 393, 42],
    ['P-084_p2', 'Buggy', 'Character', 'Blue', 447, 282, 158],
    ['P-107_p1', 'Gol.D.Roger', 'Character', 'Purple', 323, 282, 35],
    ['ST27-005_p1', 'Marshall.D.Teach', 'Character', 'Black', 513, 347, 160],
    ['ST31-004_p1', 'Monkey.D.Luffy', 'Character', 'Red', 1250, 860, 367],
    ['ST32-002_p1', 'Kouzuki Oden', 'Character', 'Green', 238, 210, 22],
  ] },
  OP18: { name: 'The Dominance of God', released: '2026-11-20', sameAs: 'OP17', cards: [
    ['OP13-012_p2', 'Nefeltari Vivi', 'Character', 'Red', 13, 8, 5],
    ['OP13-113_p2', 'Lilith', 'Character', 'Yellow', 3, 3, 0],
    ['OP17-040_p2', 'Edward.Newgate', 'Character', 'Blue', 7, 6, 0],
    ['OP18-084_p2', 'Saint Gunko', 'Character', 'Black', 10, 8, 2],
    ['ST24-004_p1', 'Law & Bepo', 'Character', 'Green', 5, 5, 0],
    ['ST34-004_p1', 'Charlotte Linlin', 'Character', 'Purple', 5, 4, 1],
  ] },
  EB03: { name: 'Extra Booster One Piece Heroines Edition', released: '2026-02-20', cards: [
    ['EB03-003_p2', 'Uta', 'Character', 'Red', 1118, 941, 160],
    ['EB03-018_p2', 'Tashigi', 'Character', 'Green', 729, 540, 166],
    ['EB03-024_p2', 'Nefeltari Vivi', 'Character', 'Blue', 1236, 1009, 197],
    ['EB03-026_p2', 'Boa Hancock', 'Character', 'Blue', 1835, 1518, 282],
    ['EB03-031_p2', 'Vinsmoke Reiju', 'Character', 'Purple', 946, 776, 157],
    ['EB03-042_p2', 'Koala', 'Character', 'Black', 752, 618, 123],
    ['EB03-045_p2', 'Perona', 'Character', 'Black', 947, 796, 135],
    ['EB03-053_p2', 'Nami', 'Character', 'Yellow', 1728, 1438, 253],
    ['EB03-055_p2', 'Nico Robin', 'Character', 'Yellow', 1627, 1230, 362],
  ] },
  EB05: { name: 'Extra Booster One Piece Heroines Edition Vol.2', released: '2026-10-30', cards: [
    ['EB05-006_p2', 'Miss Buckingham Stussy', 'Character', 'Red', 36, 28, 7],
    ['EB05-016_p2', 'Nico Robin', 'Character', 'Green', 98, 71, 25],
    ['EB05-031_p1', 'Vinsmoke Reiju', 'Character', 'Purple', 34, 31, 3],
    ['OP01-016_p8', 'Nami', 'Character', 'Red', 117, 89, 27],
    ['OP14-033_p4', 'Perona', 'Character', 'Green', 33, 27, 5],
    ['OP17-081_p1', 'Gerd', 'Character', 'Black', 19, 15, 4],
    ['OP17-109_p1', 'Charlotte Pudding', 'Character', 'Yellow', 34, 27, 5],
    ['ST17-004_p2', 'Boa Hancock', 'Character', 'Blue', 158, 135, 22],
  ] },
  PRB02: { name: 'Premium Booster One Piece Card The Best Vol.2', released: '2025-10-03', cards: [
    ['EB02-061_p3', 'Monkey.D.Luffy', 'Character', 'Purple', 2149, 1897, 222],
    ['OP05-091_p4', 'Rebecca', 'Character', 'Black', 987, 801, 179],
    ['OP06-007_p2', 'Shanks', 'Character', 'Red', 1568, 1396, 157],
    ['OP06-047_p4', 'Charlotte Pudding', 'Character', 'Blue', 934, 822, 106],
    ['OP08-023_p2', 'Carrot', 'Character', 'Green', 757, 655, 92],
    ['OP09-020_p1', 'Come On!! We\'ll Fight You!!', 'Event', 'Red', 1601, 1374, 205],
    ['OP09-057_p1', 'Cross Guild', 'Event', 'Blue', 1633, 1399, 214],
    ['OP09-078_p1', 'Gum-Gum Giant', 'Event', 'Purple', 2027, 1552, 426],
    ['OP09-096_p1', 'My Era...Begins!!', 'Event', 'Black', 1183, 994, 182],
    ['OP10-119_p3', 'Trafalgar Law', 'Character', 'Yellow', 1006, 842, 151],
  ] },
}

/** Share of the final PSA count reached after some months: about two years to get there (see manga.ts). */
const reached = (months: number, speed: number) => Math.min(1, (1 - Math.exp(-months / speed)) / (1 - Math.exp(-24 / speed)))
const monthsOld = (released: string) => (Date.parse(READ) - Date.parse(released)) / (86400000 * 30.44)
const round50 = (n: number) => Math.round(n / 50) * 50

function estimateFor(code: string): NonNullable<Printing['boosterEstimate']> {
  const { released, cards, sameAs } = SETS[code]
  if (sameAs) return { ...estimateFor(sameAs), set: code, growth: undefined, setTop: undefined, basis: `PSA has graded too few ${code} cards to go by yet, so this assumes as many copies as each ${sameAs} SP` }
  const top = cards.map(c => c[4]).sort((a, b) => b - a).slice(0, 2)
  const setTop = Math.round((top[0] + top[1]) / 2)
  const months = monthsOld(released)
  const copies = (share: number, speed: number) => round50(setTop / reached(months, speed) * 1.07 / share)
  const factor = Math.round(100 / reached(months, 12)) / 100
  return { mid: copies(0.5, 12), low: copies(0.65, 8), high: copies(0.35, 16), set: code, setTop, ...(factor > 1 ? { growth: { months: Math.round(months), factor } } : {}) }
}

const cardNumber = (image: string) => image.replace(/_p\d+$/, '')
const spId = (image: string, code: string) => `${cardNumber(image)}_${code.toLowerCase()}-sp`

export const spPrintings: Printing[] = Object.entries(SETS).flatMap(([code, set]) => {
  const boosterEstimate = estimateFor(code)
  return set.cards.map(([image, name, category, color, graded, , , style]): Printing => ({
    id: spId(image, code), cardNumber: cardNumber(image), name, variant: 'SP', category, colors: [color],
    description: `${style ? `${style} SP` : 'SP'}, ${set.name} (${code})`,
    imageUrl: `${IMG}${image.split('-')[0]}/${image}_EN.webp`,
    imageCredit: 'Image: Limitless TCG.',
    boosterEstimate: { ...boosterEstimate, ...(set.sameAs ? {} : { graded }) },
  }))
})

export const spGraded: Record<string, ManualGraded[]> = Object.fromEntries(Object.entries(SETS).flatMap(([code, set]) =>
  set.cards.map(([image, , , , total, g10, g9]) => [spId(image, code), [{ grader: 'PSA' as const, total, g10, g9, checked: READ }]])))
