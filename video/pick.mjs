// Picks the card for a given day and writes its on-screen text and caption.
// Reads the same data as the site (src/data), so a video never says more than the site does.
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const load = p => import(pathToFileURL(resolve(root, p)).href)
const { buildCards } = await load('src/lib/population.ts')
const { facts } = await load('src/data/facts.ts')
const { SITE_URL, cardPath } = await load('src/lib/seo.ts')

/** The first day of the rotation. Day N after it shows card N of the shuffled list. */
export const START = '2026-12-06'

const n = x => x.toLocaleString('en-US')
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5)

// Small seeded shuffle, so the order is the same on every run but cards of one kind don't bunch up.
function shuffle(list, seed) {
  const a = [...list]
  let s = seed >>> 0
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32)
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

/** True when every event behind the card is over, so its count won't grow after the video is posted. */
const finished = (c, date) => c.obtain.every(o => o.event.locations.every(l => l.date <= date) && (!o.event.storeEventPeriod || o.event.storeEventPeriod.to <= date))

/**
 * Cards a video can be made for: an image, a final exact count of at most 1,000 copies (or a checked fact).
 * The order takes one card from each kind in turn (trophy, champion, alt art, serial...) so the days vary.
 */
export function pool(date) {
  const cards = buildCards(date)
  const withFact = new Set(facts.filter(f => f.cardId).map(f => f.cardId))
  const ok = cards.filter(c => c.imageUrl && (stories[c.id] || c.population) && (stories[c.id] || withFact.has(c.id) || (!c.partial && c.population <= 1000 && finished(c, date))))
  // Sorted by id first so adding a card to the data only moves a few cards, not the whole order.
  ok.sort((a, b) => a.id.localeCompare(b.id))
  const groups = new Map()
  for (const c of ok) { const k = c.variant.replace(/^Top \d+ /, ''); groups.set(k, [...(groups.get(k) ?? []), c]) }
  const queues = shuffle([...groups.keys()].sort(), 7).map((k, i) => shuffle(groups.get(k), 20261206 + i))
  const list = []
  while (queues.some(q => q.length)) for (const q of queues) if (q.length) list.push(q.shift())
  return { cards, list }
}

/** The card for a day (ISO date). */
export function pickCard(date) {
  const { list } = pool(date)
  const i = ((days(START, date) % list.length) + list.length) % list.length
  return list[i]
}

/** Where the copies came from, biggest source first: "Top 8 · Treasure Cup August 2026". */
function sources(c) {
  return c.obtain.filter(o => o.copies).sort((a, b) => b.copies - a.copies)
}

const plural = (x, one, many) => (x === 1 ? one : many)

/**
 * Hand-written videos for cards with a story the numbers alone don't tell. Each field replaces the
 * generated one: hook (on screen), stat (the number under the card; count: false shows it as text),
 * fact, voice (one line per scene: hook, card, fact) and caption. Every claim must be checked
 * against the site's data or a linked source.
 */
export const stories = {
  // Source: src/data/facts.ts (official Super Pre-Release Event page) and the event date in events.ts.
  'P-001_spr22': {
    hook: { top: 'The very first', big: 'P-001', bottom: 'winner card in English' },
    stat: { num: 'SEPT 2022', unit: 'Super<br>Pre-Release', count: false },
    fact: 'Every player got the regular P-001 Luffy. Only the store winner got this silver foil version.',
    factSource: 'Official event page',
    voice: {
      hook: 'Okay, this one is special! The very first winner card ever given at an English One Piece event!',
      card: 'Meet the silver foil P 1 Luffy, from the Super Pre-Release Event, way back in September 2022!',
      fact: 'Everyone got the regular version... but only the store winner got this shiny foil!',
    },
    caption: [
      'The very first winner card ever given at an English One Piece TCG event 🏴‍☠️',
      '',
      'The Silver Foil P-001 Luffy, from the Super Pre-Release Event in September 2022. Every player got the regular P-001; only the store winner got the foil.',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #optcg #monkeydluffy #opgrails',
    ].join('\n'),
  },
  // Source: PSA grades a separate "Incorrect Text" variety (7 graded as of December 2026, from PSA's
  // population report via the site owner); the owner's photo (assets/) shows the extra line. The normal
  // card ends after the Rush reminder text.
  'P-001_sc23': {
    image: 'assets/p-001-sc23-incorrect-text.png',
    // Shown in place of the card next to the fact: the error copy (top) and the normal card (bottom).
    compare: { image: 'assets/p-001-sc23-compare.png', top: 'Error', bottom: 'Normal' },
    hook: { top: 'Only 7 graded', big: 'ERROR', bottom: 'Can you spot it?' },
    stat: { num: '7', unit: 'graded with<br>the error', count: false },
    fact: 'The error copy has an extra line: "K.O. up to 1 of your opponent\'s Characters with a cost of 5 or less."',
    factSource: 'PSA "Incorrect Text" variety · photos of both versions',
    voice: {
      hook: 'Only seven of these have ever been graded... and the error is hiding in the text!',
      card: 'Meet the Store Championship winner P 1 Luffy, from 2023!',
      fact: 'Look closely! The error copy adds: K O up to one of your opponent\'s Characters with a cost of five or less. The normal card stops after Rush!',
    },
    caption: [
      'Can you spot the error? 👀 Only 7 have been graded',
      '',
      'Some copies of the 2023 Store Championship winner P-001 Luffy have an extra line of text the card should not have: "K.O. up to 1 of your opponent\'s Characters with a cost of 5 or less." PSA grades them as a separate "Incorrect Text" version.',
      '',
      'Check yours! Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #errorcard #misprint #monkeydluffy',
    ].join('\n'),
  },
  // Source: facts.ts (official Deck Limited Battles page) and the site's count for this card: 618 counted
  // plus about 7 estimated from the 25-26 Finals prize walls, of a print run of 700 (December 2026).
  'ST01-001_serial': {
    hook: { top: 'The very first', big: 'SERIAL', bottom: 'card in English' },
    stat: { num: '~625/700', unit: 'given out<br>so far', count: false },
    fact: 'The first copies went to the Top 2 of the online Deck Limited Battles in October 2022. About 625 of the 700 are out, so roughly 75 are still to come.',
    factSource: 'Official event pages · OPGrails count',
    voice: {
      hook: 'Okay, this is the very first serial card ever given out in English!',
      card: 'Meet the S T 1 Luffy, numbered out of only seven hundred!',
      fact: 'The first copies went to the top two of the Deck Limited Battles, back in October 2022. About six hundred and twenty five are out there now... so around seventy five are still missing!',
    },
    cta: {
      text: 'When will they give out the remaining ~75?',
      voice: 'So... when do you believe they are gonna give the remaining? Tell me in the comments!',
    },
    caption: [
      'The very first serial card ever given out in English 🔢',
      '',
      'The ST01-001 Luffy is numbered out of 700. The first copies went to the Top 2 of the online Deck Limited Battles in October 2022. About 625 have been handed out so far, so roughly 75 are still to come.',
      '',
      'When do you believe they are gonna give the remaining? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #serialcard #monkeydluffy #opgrails',
    ].join('\n'),
  },
  // Source: the site's count. Treasure Cup May 2025 gave the Top 8 alt art at 6 online events listed on the
  // official page (8 each = 48). Side-event Treasure Cups at Regionals aren't listed, so they aren't counted.
  // The only lower Top 8 count (ST32-003 Mihawk, Dec 2026) is still being given out and will reach about 104.
  'OP09-069_tc25': {
    hook: { top: 'The rarest', big: 'TOP 8', bottom: 'prize card we count' },
    stat: { num: '48', unit: 'copies<br>counted', count: false },
    fact: 'It was given only at the six online Treasure Cups of May 2025, 8 copies each. That makes 48 counted copies, the fewest of any Top 8 card on the site.',
    factSource: 'Official event page · OPGrails count',
    voice: {
      hook: 'Okay, this is the rarest Top 8 prize card we have ever counted!',
      card: 'Meet Trafalgar Law, the Top 8 alt art from Treasure Cup May 2025!',
      fact: 'Only six Treasure Cups gave it out, all online, eight copies each. That is just forty eight copies!',
    },
    cta: {
      text: 'Do you own one?',
      voice: 'So... do you own one, or are you still hunting for it? Tell me in the comments!',
    },
    caption: [
      'The rarest Top 8 prize card we count: only 48 copies 🏆',
      '',
      'The OP09-069 Trafalgar Law Top 8 alt art was given only at the six online Treasure Cups of May 2025, 8 copies each. That makes 48 counted copies, the fewest of any Top 8 card on OPGrails.',
      '',
      'Do you own one, or are you still hunting for it? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #treasurecup #trafalgarlaw #opgrails',
    ].join('\n'),
  },
  // Source: the site's count on 2026-12-10: 21 Top 8 alt art cards given out so far, 3,445 copies in total.
  // The rarest final count is the OP09-069 Law (48); the Dec 2026 Mihawk shows 40 but is still being given out.
  // Not tied to one card's own facts, so it has its own key; "card" is the card shown.
  'rarest-nami': {
    card: 'OP14-031_tc-may26',
    countdown: true,
    hook: { top: 'The rarest Nami', big: '3', bottom: 'Top 64 prize cards' },
    items: [
      { card: 'OP09-050_rs1-25', mark: 'No. 3', tier: 'Regionals 2025', short: 'Regionals 25', name: 'Nami', sub: 'OP09-050 · Top 64 · Regionals Season 1 2025', count: 2752, atLeast: true, unit: 'copies<br>or more',
        voice: 'Number three: Regionals twenty twenty five! Two thousand seven hundred!' },
      { card: 'OP15-108_rs2', mark: 'No. 2', tier: 'Regionals 2026', short: 'Regionals 26', name: 'Nami', sub: 'OP15-108 · Top 64 · Regionals Season 2 2026', count: 2368, atLeast: true, unit: 'copies<br>or more',
        voice: 'Number two: Regionals twenty twenty six! Two thousand four hundred!' },
      { card: 'OP14-031_tc-may26', mark: 'No. 1', tier: 'Treasure Cup', short: 'Treasure Cup', name: 'Nami', sub: 'OP14-031 · Top 64 · Treasure Cup May 2026', count: 2048, atLeast: true, unit: 'copies<br>or more',
        voice: 'Number one: Treasure Cup May! Two thousand and forty eight!' },
      { card: 'OP10-033_CSW1', pair: 'OP10-033_CSF1', bonus: true, mark: 'But...', tier: 'Champion & Finalist', name: 'Champion & Finalist Nami', sub: 'OP10-033 · Finals 25-26 · Finalist: 130 copies', count: 12, unit: 'Champion<br>copies',
        voice: 'But the rarest Nami of all? The Champion version: only twelve! The Finalist? One hundred thirty!' },
    ],
    end: { note: 'Nami has never been a Top 8 or Top 16 prize card', text: 'Which Nami do you have?' },
    voice: {
      hook: 'Nami has three Top 64 prize cards! Which is the rarest?',
      cta: 'Which Nami do you have?',
    },
    caption: [
      'The rarest Nami prize cards 🍊',
      '',
      'Nami has never been a Top 8 or Top 16 prize card, only Top 64:',
      'No. 3: OP09-050, Regionals Season 1 2025, 2,752+ copies',
      'No. 2: OP15-108, Regionals Season 2 2026, 2,368+ copies',
      'No. 1: OP14-031, Treasure Cup May 2026, 2,048+ copies',
      '',
      'But the rarest Nami of all is the OP10-033 Champion version from the Championship 25-26 Finals Season 1: only 12 copies (6 for each of the 2 champions). The Finalist version of the same card has 130.',
      '',
      'Which Nami do you have? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #nami #treasurecup #opgrails',
    ].join('\n'),
  },
  'rarest-boa': {
    card: 'OP16-032_tc-aug26',
    hook: { top: 'The rarest Boa Hancock', big: '146', bottom: 'copies given out' },
    fact: 'The Top 8 prize of Treasure Cup August 2026: 8 copies at each of 18 events, plus 2 at the Gen Con Treasure Cup. The Regionals Top 64 Boa has over 2,100.',
    factSource: 'OPGrails count from the official event pages',
    voice: {
      hook: 'The rarest Boa Hancock prize card... only one hundred forty six copies!',
      card: 'This Top 8 Boa, from Treasure Cup August!',
      fact: 'Eight copies at each of eighteen events, plus two at Gen Con. The Regionals Top 64 Boa? Over two thousand one hundred!',
    },
    cta: {
      text: 'Is she in your collection?',
      voice: 'So... is she in your collection?',
    },
    caption: [
      'The rarest Boa Hancock: only 146 copies 🐍',
      '',
      'OP16-032 Boa Hancock was the Top 8 prize of Treasure Cup August 2026: 8 copies at each of 18 events, plus 2 at the Gen Con Treasure Cup.',
      '',
      'For comparison, the OP14-112 Regionals Top 64 Boa has over 2,100 copies.',
      '',
      'Store winner promos, like the OP-15 Release Event Boa, are given at every participating store, so their count isn\'t known and they aren\'t in this ranking.',
      '',
      'Is she in your collection? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #boahancock #treasurecup #opgrails',
    ].join('\n'),
  },
  'tc-dec26-luffy': {
    card: 'OP16-015_tc-dec26',
    hook: { top: 'Only', big: '832', bottom: 'of this Luffy will exist' },
    stat: { num: '640', unit: 'copies<br>so far', count: false },
    fact: '10 of the 13 Treasure Cup December events are done. The last 3 (Orlando, London, Melbourne) are in January, so it ends at 832 copies: the second rarest Top 64 of 2026.',
    factSource: 'OPGrails count from the official event page, December 2026',
    voice: {
      hook: 'Only eight hundred thirty two of this Luffy will ever exist!',
      card: 'The Top 64 Luffy from Treasure Cup December! Six hundred forty given out so far!',
      fact: 'The last three events are in January. Then it ends at eight hundred thirty two... the second rarest Top 64 of the year!',
    },
    cta: {
      text: 'Are you chasing this Luffy?',
      voice: 'So... are you chasing this Luffy? Tell me in the comments!',
    },
    caption: [
      'The newest Treasure Cup Luffy: only 640 copies so far 🏴‍☠️',
      '',
      'OP16-015 Monkey.D.Luffy is the Top 64 prize of Treasure Cup December 2026. 10 of its 13 events are done, so 640 copies have been given out.',
      '',
      'The last 3 events (Orlando, London and Melbourne) are in January. When they are done, it will end at 832 copies: the second rarest Top 64 card of 2026, after the March Treasure Cup Garp.',
      '',
      'Are you chasing this Luffy? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #treasurecup #luffy #opgrails',
    ].join('\n'),
  },
  'flame-auction': {
    card: 'TROPHY_ff-na',
    hook: { top: 'One card sold for', big: '$269K', bottom: 'at a US auction' },
    fact: 'Only the champion of the Flame-Flame Fruit Coliseum in Dallas (Sept 2026, up to 5,000 players) got this 1/1 trophy card. Graded PSA 10, it sold at Goldin on Dec 16, 2026 for $269,620.',
    factSource: 'Goldin Fall Pop Culture Elite Auction (Auction Report); official event page',
    voice: {
      hook: 'Two hundred sixty nine thousand dollars... for one single card!',
      card: 'The Flame-Flame Fruit trophy card! Only one copy exists!',
      fact: 'Only the champion of the Flame-Flame Fruit Coliseum in Dallas got it. Graded PSA ten, it just sold at Goldin for two hundred sixty nine thousand dollars!',
    },
    cta: {
      text: 'Would you pay that for one card?',
      voice: 'So... would you pay that much for one card?',
    },
    caption: [
      'One card. One copy. $269,620. 🔥',
      '',
      'The Flame-Flame Fruit Coliseum North America Champion trophy card is a true 1/1: only the champion of the Flame-Flame Fruit Coliseum at BCG Fest Dallas (September 19-20, 2026, up to 5,000 players) received it.',
      '',
      'Graded PSA 10, it sold at Goldin\'s Fall Pop Culture Elite Auction on December 16, 2026 for $269,620.',
      '',
      'Would you pay that for one card? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #flameflamefruit #goldin #opgrails',
    ].join('\n'),
  },
  'top32': {
    card: 'OP02-096_rg23',
    countdown: true,
    hook: { top: 'Only', big: '2', bottom: 'Top 32 cards ever made' },
    items: [
      { card: 'OP02-096_rg23', mark: '1 of 2', tier: 'Top 32 alt art', short: 'Kuzan', name: 'Kuzan', sub: 'OP02-096 · Championship 2023 Regionals', count: 736, unit: 'copies<br>given out',
        voice: 'The first one: Kuzan, from the twenty twenty three Regionals! Seven hundred thirty six copies!' },
      { card: 'OP03-013_rg23', mark: '2 of 2', tier: 'Top 32 alt art', short: 'Marco', name: 'Marco', sub: 'OP03-013 · Championship 2023 Regionals', count: 768, unit: 'copies<br>given out',
        voice: 'And the second: Marco, from the last Regionals of twenty twenty three! Seven hundred sixty eight!' },
    ],
    end: { note: 'No Top 32 alt art has been made since 2023', text: 'Do you have one of them?' },
    voice: {
      hook: 'Did you know? Only two Top 32 prize cards were ever made!',
      cta: 'None since twenty twenty three! Do you have one of them?',
    },
    caption: [
      'Only 2 Top 32 prize cards were ever made 🏴‍☠️',
      '',
      'OP02-096 Kuzan: Top 32 at the Championship 2023 Regionals (July – October 2023), 736 copies given out',
      'OP03-013 Marco: Top 32 at the Championship 2023 Regionals (October – December 2023), 768 copies given out',
      '',
      'Both were given out at the 2023 Regionals, and no Top 32 alt art has been made since.',
      '',
      'Do you have one of them? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #kuzan #marco #opgrails',
    ].join('\n'),
  },
  'rarest-2023': {
    card: 'OP01-025_tc23',
    countdown: true,
    hook: { top: 'Back to 2023', big: '3', bottom: 'rarest Top 8, 16 & 64 cards' },
    items: [
      { card: 'OP02-018_tc23', rank: 3, tier: 'Rarest Top 64', short: 'Top 64', name: 'Marco', sub: 'OP02-018 · Treasure Cups Aug & Nov 2023', count: 1024, unit: 'copies<br>given out',
        voice: 'Number three, the rarest Top 64: Marco! One thousand and twenty four copies!' },
      { card: 'ST04-005_tc23', rank: 2, tier: 'Rarest Top 16', short: 'Top 16', name: 'Queen', sub: 'ST04-005 · Treasure Cups Aug & Nov 2023', count: 256, unit: 'copies<br>given out',
        voice: 'Number two, the rarest Top 16: Queen! Only two hundred fifty six!' },
      { card: 'OP01-025_tc23', rank: 1, tier: 'Rarest Top 8', short: 'Top 8', name: 'Roronoa Zoro', sub: 'OP01-025 · Treasure Cups Aug & Nov 2023', count: 128, unit: 'copies<br>given out',
        voice: 'And number one, the rarest Top 8: Zoro! Only one hundred twenty eight copies!' },
    ],
    end: { note: 'All 3 from the August and November 2023 Treasure Cups', text: 'Which one is your favourite?' },
    voice: {
      hook: 'Back to twenty twenty three! Here are its rarest prize cards!',
      cta: 'Which one is your favourite?',
    },
    caption: [
      'Back to 2023... here are its rarest prize cards 🏆',
      '',
      '#3 Rarest Top 64: OP02-018 Marco, 1,024 copies',
      '#2 Rarest Top 16: ST04-005 Queen, only 256 copies',
      '#1 Rarest Top 8: OP01-025 Roronoa Zoro, only 128 copies',
      '',
      'All three were given out at the same two events: Treasure Cup August 2023 and Treasure Cup November – December 2023, 16 events in total.',
      '',
      'Which one is your favourite? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #treasurecup #zoro #opgrails',
    ].join('\n'),
  },
  'rarest-2024': {
    card: 'OP01-094_tc24',
    countdown: true,
    hook: { top: 'Throwback to 2024', big: '3', bottom: 'rarest Top 8, 16 & 64 cards' },
    items: [
      { card: 'OP02-098_tc24', rank: 3, tier: 'Rarest Top 64', short: 'Top 64', name: 'Koby', sub: 'OP02-098 · Treasure Cup February 2024', count: 512, atLeast: true, unit: 'copies<br>or more',
        voice: 'Number three, the rarest Top 64: Koby! At least five hundred twelve copies!' },
      { card: 'ST06-012_tc24', rank: 2, tier: 'Rarest Top 16', short: 'Top 16', name: 'Monkey.D.Garp', sub: 'ST06-012 · Treasure Cup February 2024', count: 128, unit: 'copies<br>given out',
        voice: 'Number two, the rarest Top 16: Garp, same Treasure Cup! Only one hundred twenty eight!' },
      { card: 'OP01-094_tc24', pair: 'OP01-070_tc24', rank: 1, tier: 'Rarest Top 8: a tie!', short: 'Top 8', name: 'Kaido & Mihawk', sub: 'Treasure Cups May and August 2024', count: 88, unit: 'copies<br>each',
        voice: 'And number one, the rarest Top 8 is a tie: Kaido and Mihawk! Only eighty eight copies each!' },
    ],
    end: { note: 'Treasure Cup February 2024 had only 8 online events', text: 'Which one is your favourite?' },
    voice: {
      hook: 'Throwback to twenty twenty four! Here are its rarest prize cards!',
      cta: 'Which one is your favourite?',
    },
    caption: [
      'Throwback to 2024... here are its rarest prize cards 🏆',
      '',
      '#3 Rarest Top 64: OP02-098 Koby, 512+ copies (Treasure Cup February 2024)',
      '#2 Rarest Top 16: ST06-012 Monkey.D.Garp, only 128 copies (Treasure Cup February 2024)',
      '#1 Rarest Top 8, a tie: OP01-094 Kaido (Treasure Cup May 2024) and OP01-070 Dracule Mihawk (Treasure Cup August 2024), only 88 copies each',
      '',
      'Koby and Garp both come from Treasure Cup February 2024, which had only 8 online events.',
      '',
      'Which one is your favourite? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #treasurecup #kaido #mihawk',
    ].join('\n'),
  },
  'rarest-2025': {
    card: 'OP09-069_tc25',
    countdown: true,
    hook: { top: 'Looking back at 2025', big: '3', bottom: 'rarest Top 8, 16 & 64 cards' },
    items: [
      { card: 'EB01-048_tc25', rank: 3, tier: 'Rarest Top 64', short: 'Top 64', name: 'Laboon', sub: 'EB01-048 · Treasure Cup May 2025', count: 384, atLeast: true, unit: 'copies<br>or more',
        voice: 'Number three, the rarest Top 64: Laboon! At least three hundred eighty four copies!' },
      { card: 'OP08-067_tc25', rank: 2, tier: 'Rarest Top 16', short: 'Top 16', name: 'Charlotte Pudding', sub: 'OP08-067 · Treasure Cup May 2025', count: 96, unit: 'copies<br>given out',
        voice: 'Number two, the rarest Top 16: Pudding! Only ninety six!' },
      { card: 'OP09-069_tc25', rank: 1, tier: 'Rarest Top 8', short: 'Top 8', name: 'Trafalgar Law', sub: 'OP09-069 · Treasure Cup May 2025', count: 48, unit: 'copies<br>given out',
        voice: 'And number one, the rarest Top 8: Law! Only forty eight copies!' },
    ],
    end: { note: 'All 3 from Treasure Cup May 2025: only 6 online events', text: 'Did you get any of them?' },
    voice: {
      hook: 'Let us look back at twenty twenty five! Here are its rarest prize cards!',
      cta: 'All three from one online Treasure Cup! Did you get any of them?',
    },
    caption: [
      'Looking back at 2025... here are its rarest prize cards 🏆',
      '',
      '#3 Rarest Top 64: EB01-048 Laboon, 384+ copies',
      '#2 Rarest Top 16: OP08-067 Charlotte Pudding, only 96 copies',
      '#1 Rarest Top 8: OP09-069 Trafalgar Law, only 48 copies',
      '',
      'All three come from Treasure Cup May 2025, which had only 6 online events.',
      '',
      'Did you get any of them? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #treasurecup #trafalgarlaw #opgrails',
    ].join('\n'),
  },
  'rarest-2026': {
    card: 'OP13-118_tc-mar26',
    countdown: true,
    hook: { top: '2026 is almost over', big: '3', bottom: 'rarest Top 8, 16 & 64 cards' },
    items: [
      { card: 'OP13-016_tc-mar26', rank: 3, tier: 'Rarest Top 64', short: 'Top 64', name: 'Monkey.D.Garp', sub: 'OP13-016 · Treasure Cup March 2026', count: 576, atLeast: true, unit: 'copies<br>or more',
        voice: 'Number three, the rarest Top 64: Garp! At least five hundred seventy six copies!' },
      { card: 'OP13-119_tc-mar26', rank: 2, tier: 'Rarest Top 16', short: 'Top 16', name: 'Portgas.D.Ace', sub: 'OP13-119 · Treasure Cup March 2026', count: 176, atLeast: true, unit: 'copies<br>or more',
        voice: 'Number two, the rarest Top 16: Ace! At least one hundred seventy six!' },
      { card: 'OP13-118_tc-mar26', rank: 1, tier: 'Rarest Top 8', short: 'Top 8', name: 'Monkey.D.Luffy', sub: 'OP13-118 · Treasure Cup March 2026', count: 72, unit: 'copies<br>given out',
        voice: 'And number one, the rarest Top 8: Luffy! Only seventy two copies!' },
    ],
    end: { note: 'All 3 from Treasure Cup March 2026: only 7 events', text: 'Did you get any of them?' },
    voice: {
      hook: 'Twenty twenty six is almost over! Here are its rarest prize cards!',
      cta: 'All three from one Treasure Cup! Did you get any of them?',
    },
    caption: [
      '2026 is almost over... here are its rarest prize cards 🏆',
      '',
      '#3 Rarest Top 64: OP13-016 Monkey.D.Garp, 576+ copies',
      '#2 Rarest Top 16: OP13-119 Portgas.D.Ace, 176+ copies',
      '#1 Rarest Top 8: OP13-118 Monkey.D.Luffy, only 72 copies',
      '',
      'All three come from Treasure Cup March 2026, which had only 7 events (plus the Red Bull Double DON!! Finals).',
      '',
      'Did you get any of them? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #treasurecup #luffy #opgrails',
    ].join('\n'),
  },
  'zoro-vs-zoro': {
    card: 'OP15-113_tc-aug26',
    hook: { top: 'Same Zoro, same prize', big: '5X', bottom: 'the price?' },
    versus: {
      card: 'OP09-076_rs1-25',
      left: { badge: 'Rarer', tag: 'Treasure Cup Aug 2026', copies: '292', price: '$1.5K' },
      right: { badge: '5x the price', tag: 'Regionals 2025', copies: '688', price: '$8.5K' },
    },
    fact: 'More than twice the copies, yet about $7,000 more. Rarity is not everything.',
    factSource: 'OPGrails counts; PriceCharting, recent PSA 10 eBay sales, Nov-Dec 2026',
    voice: {
      hook: 'Same Zoro, same Top 16 prize... but one costs five times more!',
      card: 'This Treasure Cup Zoro? Only two hundred ninety two copies!',
      fact: 'The Regionals Zoro has six hundred eighty eight, more than double! Yet PSA tens sell for about eight and a half thousand dollars. The rarer one? Around fifteen hundred!',
    },
    cta: {
      text: 'Which one would you buy?',
      voice: 'So... which one would you buy? Tell me in the comments!',
    },
    caption: [
      'Same Zoro, same Top 16 prize... 5x the price? 🤔',
      '',
      'OP15-113 Zoro (Treasure Cup Aug 2026, Top 16): 292 copies given out. Recent PSA 10 sales: about $1,500.',
      'OP09-076 Zoro (CS 25-26 Regionals, Top 16): 688 copies given out. Recent PSA 10 sales: about $8,500.',
      '',
      'Which one would you buy? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      'Prices: PriceCharting, eBay PSA 10 sales Nov-Dec 2026.',
      '',
      '#onepiececardgame #onepiecetcg #zoro #psa10 #opgrails',
    ].join('\n'),
  },
  'top8-count': {
    card: 'OP09-069_tc25',
    hook: { top: 'There are', big: '21', bottom: 'Top 8 prize cards' },
    stat: { num: '48', unit: 'copies:<br>the rarest', count: false },
    fact: 'All 21 Top 8 alt arts together come to about 3,445 copies. The rarest is this OP09-069 Law from Treasure Cup May 2025: just 48 counted.',
    factSource: 'OPGrails count, December 2026',
    voice: {
      hook: 'Okay! There are twenty one Top 8 prize cards in English... but which one is the rarest?',
      card: 'It is this one! Trafalgar Law, from Treasure Cup May 2025!',
      fact: 'All twenty one together come to about three thousand four hundred copies... and this Law has just forty eight!',
    },
    cta: {
      text: 'Which Top 8 card do you own?',
      voice: 'So... which Top 8 card do you have? Tell me in the comments!',
    },
    caption: [
      '21 Top 8 prize cards... which one is the rarest? 🏆',
      '',
      'There are 21 Top 8 alt art prize cards in English so far, about 3,445 copies in total. The rarest is the OP09-069 Trafalgar Law from Treasure Cup May 2025: just 48 counted copies.',
      '',
      'Which Top 8 card do you own? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #treasurecup #trafalgarlaw #opgrails',
    ].join('\n'),
  },
  // Source: events.ts notes for the 2023 and 2024 World Finals (top 3 cards made in English, Japanese and
  // Simplified Chinese; each player got their region's language) and facts.ts (CGC: an English gold
  // OP05-119, never handed out at the event, sold for $315,600 at Alt on December 4, 2025).
  'wf-languages': {
    card: 'OP05-119_wf23-1st',
    hook: { top: 'Printed in 3 languages', big: '1', bottom: 'handed out' },
    stat: { num: '3', unit: 'languages<br>printed', count: false },
    fact: 'Each World Final winner got only their own region\'s version. The other copies were never handed out... yet an English gold one sold for $315,600 in 2025.',
    factSource: 'Official event page · CGC',
    voice: {
      hook: 'The World Final prize cards were printed in three languages... but only one was handed out!',
      card: 'Like this gold O P 5 Luffy, from the 2023 World Final!',
      fact: 'Each winner got their own region\'s version. The rest were never given out... yet an English one sold for over three hundred thousand dollars!',
    },
    cta: {
      text: 'Who has the other copies?',
      voice: 'So... who owns the other copies? Comment below!',
    },
    caption: [
      'Printed in 3 languages. Only 1 handed out. So who has the rest? 🤔',
      '',
      'The top 3 prize cards of the 2023 and 2024 One Piece World Finals were made in English, Japanese and Simplified Chinese. Each player got the version for their own region, so the other copies were never handed out at the event. Yet an English gold OP05-119 Luffy sold for $315,600 in December 2025.',
      '',
      'Who do you think owns the other copies? 👇 Comment below!',
      '',
      'Population of every One Piece prize card: link in bio 👉 opgrails.com',
      '',
      '#onepiececardgame #onepiecetcg #worldfinal #monkeydluffy #opgrails',
    ].join('\n'),
  },
}

/** The text shown in the video and posted with it. */
export function videoText(c, key = c.id) {
  const t = baseText(c)
  const story = stories[key]
  return story ? { ...t, ...story, story: true } : t
}

/** Keeps whole sentences up to about 30 words, so the fact can be read in under ten seconds. */
export function shortFact(text, words = 30) {
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [text]
  let out = ''
  for (const s of sentences) {
    if (out && (out + s).split(/\s+/).length > words) break
    out += s
  }
  return out.trim()
}

function baseText(c) {
  const pop = c.population ?? 0
  const atLeast = c.partial
  const src = sources(c)
  const events = src.reduce((s, o) => s + o.eventCount, 0)
  const main = src[0]

  // The hook: the first words on screen, read in under two seconds.
  let hook
  if (c.printRun) hook = { top: 'Numbered out of only', big: n(c.printRun), bottom: 'copies' }
  else if (pop === 1) hook = { top: 'Only', big: '1', bottom: 'copy ever given out' }
  else hook = { top: atLeast ? 'At least' : 'Only', big: n(pop), bottom: 'copies given out' }

  // The fact: a checked fact from the site when there is one, otherwise built from the count.
  const curated = facts.find(f => f.cardId === c.id)
  let fact
  if (curated) fact = shortFact(curated.text, 26)
  else if (c.printRun) fact = `Each copy carries its own serial number out of ${n(c.printRun)}. So far ${n(pop)} have been handed out.`
  else if (src.length === 1 && main.eventCount === 1) fact = `Given only to the ${tierName(main)} of ${main.event.name}, a one-off event: ${n(pop)} ${plural(pop, 'copy', 'copies')} and no other way to get it.`
  else if (src.length === 1) fact = `Given only to the ${tierName(main)} of ${main.event.name}: ${main.perEvent} ${plural(main.perEvent, 'copy', 'copies')} at each of ${main.eventCount} events.`
  else fact = `Handed out at ${events} events, mostly to the ${tierName(main)} of ${main.event.name}.`

  const url = SITE_URL + cardPath(c)
  const short = url.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const title = /sheet|jumbo|\[/i.test(c.name) ? c.name : `${c.name} ${c.cardNumber}`
  const tag = c.name.replace(/[^A-Za-z]/g, '').toLowerCase()
  const hookLine = c.printRun
    ? `The ${title} serial card is numbered out of only ${n(c.printRun)} 🔢`
    : pop === 1
      ? `Only ONE copy of the ${title}${/sheet|jumbo/i.test(c.name) ? '' : ` ${c.variant.toLowerCase()} card`} was ever given out 🏆`
      : `${atLeast ? 'At least' : 'Only'} ${n(pop)} copies of the ${title}${/sheet|jumbo/i.test(c.name) ? '' : ` ${c.variant.toLowerCase()} card`} were ever given out 🏴‍☠️`
  const caption = [
    hookLine,
    '',
    fact,
    '',
    `Population of every One Piece prize card: link in bio 👉 opgrails.com`,
    '',
    ['#onepiececardgame', '#onepiecetcg', '#optcg', '#opgrails', c.category === 'Character' && tag.length > 2 ? `#${tag}` : ''].filter(Boolean).join(' '),
  ].join('\n')

  return {
    id: c.id, name: c.name, cardNumber: c.cardNumber, variant: c.variant,
    imageUrl: c.imageUrl, population: pop, atLeast, printRun: c.printRun ?? null,
    hook, fact, factSource: curated?.source?.label ?? 'Official event pages',
    given: main ? `${tierName(main)} · ${main.event.name}` : '',
    event: main?.event.name ?? '',
    events, url, short, caption,
  }
}

function tierName(o) {
  const l = o.tier.label
  if (/^Champion$/i.test(l)) return 'Champion'
  if (/^\d+(st|nd|rd|th) Place$/i.test(l)) return `${l.toLowerCase().replace(' place', '')} place finisher`
  return l.replace(/\s*\(.*\)$/, '')
}

/** Text and numbers for the intro video that explains the site. */
export async function introText(date = new Date().toISOString().slice(0, 10)) {
  const { events } = await load('src/data/events.ts')
  const cards = buildCards(date)
  const held = events.reduce((s, e) => s + e.locations.filter(l => l.date <= date).length, 0)
  const byId = id => cards.find(c => c.id === id)?.imageUrl
  // Famous cards for the fan of cards: World Final trophies and the rarest serial cards.
  const images = ['ST01-001_serial', 'OP05-119_wf23-1st', 'WF25_1st', 'OP07-109_wf24-1st', 'OP12-020_serial'].map(byId).filter(Boolean)
  const caption = [
    'What is OPGrails? 🏴‍☠️',
    '',
    `A free site that counts how many copies of every One Piece prize card were given out: ${n(cards.length)} cards from ${n(held)} official events, from Treasure Cups to the World Finals.`,
    '',
    'Follow for a new card fact every day. Search your cards: link in bio 👉 opgrails.com',
    '',
    '#onepiececardgame #onepiecetcg #optcg #cardcollector #opgrails',
  ].join('\n')
  return { cards: cards.length, events: held, images, caption }
}

/** Text written for the screen, rewritten so the voice reads it naturally. */
export function speak(s) {
  return s
    .replace(/opgrails\.com/gi, 'O P Grails dot com')
    .replace(/OPGrails/gi, 'O P Grails')
    .replace(/\s*\([^)]*\)/g, '') // "(Mar – Apr)", "(25-26)"
    .replace(/\b([A-Z]{1,3})(\d{2})-(\d{3})\b/g, (_, a, set, num) => `${a.split('').join(' ')} ${Number(set)}, ${num.split('').join(' ')}`) // ST01-001
    .replace(/\bP-(\d{3})\b/g, (_, num) => `P ${Number(num)}`)
    .replace(/\b0*(\d+)\/0*(\d+)\b/g, '$1 of $2') // 001/001
    .replace(/\b(\d{2})-(\d{2})\b/g, '$1 $2') // 25-26
    .replace(/\bCS\s?(?=\d)/g, 'Championship ')
    .replace(/\b(TCG|EGB)\b/g, m => m.split('').join(' '))
    .replace(/([A-Za-z])\.(?=[A-Z])/g, '$1 ') // Monkey.D.Luffy -> Monkey D Luffy
    .replace(/\s+/g, ' ').trim()
}

/** The voice-over for a daily video, one line per scene. */
export function voiceLines(t) {
  // Short, upbeat lines: exclamation marks make the voice sound livelier.
  const hook = t.printRun ? `This card is numbered out of only ${n(t.printRun)}!`
    : t.population === 1 ? 'Only one copy of this card was ever given out!'
    : `${t.atLeast ? 'At least' : 'Only'} ${n(t.population)} copies of this card were ever given out!`
  const v = t.variant.toLowerCase()
  const what = /(art|sheet|card)$/.test(v) ? v : `${v} card`
  const card = t.event ? `Meet ${t.name}, the ${what} from ${t.event}!` : `Meet ${t.name}, ${what}!`
  const say = t.voice ?? {}
  return [
    { id: 'hook', text: say.hook ?? speak(hook) },
    { id: 'card', text: say.card ?? speak(card) },
    { id: 'fact', text: say.fact ?? speak(t.fact) },
    { id: 'cta', text: t.cta?.voice ?? speak('So... how rare are your cards? Check at opgrails.com!') },
  ]
}

/** The voice-over for the intro video. */
export function introLines(t) {
  return [
    { id: 'q', text: 'How many copies of your prize card actually exist?' },
    { id: 'logo', text: speak('Meet OPGrails, the prize card log of the Grand Line.') },
    { id: 'stats', text: `We track ${n(t.cards)} One Piece prize cards, from ${n(t.events)} official events.` },
    { id: 'points', text: 'For every card, you get its population, counted from the official event pages. Treasure Cups, Regionals, Finals and World Finals.' },
    { id: 'cta', text: speak('Follow for a new card fact every day, and check your cards at opgrails.com. Link in bio.') },
  ]
}
