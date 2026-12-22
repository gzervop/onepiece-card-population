// Build step helpers: static landing pages that need no JavaScript (fast on phones) and are
// written at build time from the site's own data, so every number on them matches the app.
//   /browse/                      all sets, characters and artists
//   /set/<code>/, /character/<name>/, /artist/<name>/   one page per group (src/lib/hubs.ts)
//   /about/                       what the site is and how the counts work
//   /guides/how-rare-are-one-piece-prize-cards/   a rarity guide with figures from the data
//   /one-piece-card-population/   the main page for "One Piece card population" and "print run" searches
//   /one-piece-psa-population/    PSA graded counts next to copies given out
import mirrored from '../src/data/mirrored.json' with { type: 'json' }
import { facts } from '../src/data/facts.ts'
import type { EventKind } from '../src/data/types.ts'
import { type Hub, type HubKind, hubsForCard } from '../src/lib/hubs.ts'
import { type CardView, fullyCounted, rarityCount } from '../src/lib/population.ts'
import { type GradedPop, gradedFor } from '../src/lib/psa.ts'
import { SITE_URL, cardPath, populationPhrase } from '../src/lib/seo.ts'

const MIRROR = mirrored as Record<string, string>
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
/** Image path as the app serves it: official URL, or a file in the site (mirror/, owner/). */
export const imagePath = (c: CardView) => MIRROR[c.id] ?? c.imageUrl
/** JSON for a <script> tag: no "</script>" can end it early. */
export const ldJson = (o: unknown) => JSON.stringify(o, null, 2).replace(/</g, '\\u003c')
const n = (x: number) => x.toLocaleString('en-US')
const plural = (k: number, one: string, many: string) => `${n(k)} ${k === 1 ? one : many}`

export const ABOUT_PATH = 'about/'
export const BROWSE_PATH = 'browse/'
export const GUIDE_PATH = 'guides/how-rare-are-one-piece-prize-cards/'
export const POPULATION_PATH = 'one-piece-card-population/'
export const PSA_PATH = 'one-piece-psa-population/'
export const MARKET_PATH = 'marketplace/'
export const FOR_SALE_PATH = 'for-sale/'
export const WANTED_PATH = 'wanted/'
/** Marketplace API (marketplace/), set at build time like the app's. Without it the two list pages say so. */
const MARKET_API = (process.env.VITE_MARKET_API ?? '').replace(/\/$/, '')

export interface SitePage { path: string; html: string; lastmod: string }

/** Sort key shared with the app: counted copies, with estimates where part of the count is estimated; unknown last. */
const rarity = rarityCount
const byRarity = (a: CardView, b: CardView) => rarity(a) - rarity(b) || a.cardNumber.localeCompare(b.cardNumber)
const popText = (c: CardView) => populationPhrase(c) ?? 'count unknown'
/** popText, plus the estimate range when part of the count is estimated. */
const popTextEst = (c: CardView) => c.population !== null && c.estimate && !c.populationOverride ? `${popText(c)}, about ${n(c.estimate.low)}–${n(c.estimate.high)} with estimates` : popText(c)
const lastRead = (cards: CardView[]) => cards.flatMap(c => c.obtain.map(o => o.event.collectedOn)).filter(Boolean).sort().pop()

const KIND_NAME: Record<EventKind, string> = {
  'Treasure Cup': 'Treasure Cups', 'Flame-Flame Fruit': 'the Flame-Flame Fruit Coliseum', Regionals: 'Regionals',
  'Extra Grand Battle': 'Extra Grand Battles', Finals: 'Championship Finals', 'Store Championship': 'Store Championships',
  'Special event': 'special events', 'Side event': 'side events', 'Random pack': 'random Championship packs', 'Store event': 'store events',
}
/** The card's PSA graded population, when known. */
const psaOf = (c: CardView): GradedPop | undefined => gradedFor(c.id).find(g => g.grader === 'PSA')
const pct = (part: number, whole: number) => `${Math.round(part / whole * 100)}%`
const list = (xs: string[]) => xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`

// ---- Page shell ----

interface Shell { path: string; title: string; description: string; body: string; ld: object[]; crumbs: { name: string; path: string }[]; type?: 'website' | 'article' }

function page(s: Shell): string {
  const up = '../'.repeat(s.path.split('/').filter(Boolean).length)
  const url = SITE_URL + s.path
  const crumbs = [{ name: 'OPGrails', path: '' }, ...s.crumbs]
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      ...s.ld,
      { '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: SITE_URL + c.path })) },
    ],
  }
  const nav = (p: string, label: string) => `<a href="${up}${p}"${p === s.path ? ' aria-current="page"' : ''}>${label}</a>`
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#0d2a4a" />
    <title>${esc(s.title)}</title>
    <meta name="description" content="${esc(s.description)}" />
    <link rel="canonical" href="${url}" />
    <link rel="icon" href="${up}favicon.svg" type="image/svg+xml" />
    <link rel="icon" href="${up}favicon-32.png" sizes="32x32" type="image/png" />
    <link rel="apple-touch-icon" href="${up}apple-touch-icon.png" />
    <meta property="og:type" content="${s.type ?? 'website'}" />
    <meta property="og:site_name" content="OPGrails" />
    <meta property="og:title" content="${esc(s.title.replace(/ \| OPGrails$/, ''))}" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:description" content="${esc(s.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE_URL}og-image.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:alt" content="OPGrails: how many copies of every One Piece prize card were given out" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(s.title.replace(/ \| OPGrails$/, ''))}" />
    <meta name="twitter:description" content="${esc(s.description)}" />
    <meta name="twitter:image" content="${SITE_URL}og-image.jpg" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="stylesheet" href="${up}pages.css" />
    <script defer src="https://cloud.umami.is/script.js" data-website-id="98e757dd-5844-4080-a4ca-3c2d89f3e213" data-domains="opgrails.com"></script>
    <script type="application/ld+json">
${ldJson(ld)}
    </script>
  </head>
  <body>
    <header class="top">
      <a class="logo" href="${up}"><span>OP</span>Grails</a>
      <nav>${nav(POPULATION_PATH, 'Card population')}${nav(PSA_PATH, 'PSA pop')}${nav(BROWSE_PATH, 'Browse')}${nav(GUIDE_PATH, 'Rarity guide')}${nav(ABOUT_PATH, 'About')}${MARKET_API ? `<details class="mm"><summary>Marketplace</summary><span class="mm-pop">${nav(FOR_SALE_PATH, 'Cards for sale')}${nav(WANTED_PATH, 'Cards wanted')}${nav(MARKET_PATH, 'How it works')}</span></details>` : ''}</nav>
    </header>
    <main>
      <p class="crumbs">${crumbs.slice(0, -1).map(c => `<a href="${up}${c.path}">${esc(c.name)}</a>`).join(' › ')} ›</p>
${s.body}
    </main>
    <footer class="foot">
      <p><a href="${up}">All prize cards</a> · ${nav(POPULATION_PATH, 'One Piece card population')} · ${nav(PSA_PATH, 'One Piece PSA population')} · ${nav(BROWSE_PATH, 'Browse by set, character or artist')} · ${nav(GUIDE_PATH, 'How rare are prize cards?')} · ${nav(FOR_SALE_PATH, 'Cards for sale')} · ${nav(WANTED_PATH, 'Cards wanted')} · ${nav(MARKET_PATH, 'How the marketplace works')} · ${nav(ABOUT_PATH, 'About OPGrails')} · <a href="https://www.instagram.com/op_grails/" rel="me noopener" target="_blank">Instagram @op_grails</a></p>
      <p>Card names and images belong to their rights holders; images load from the official site.</p>
    </footer>
  </body>
</html>
`
}

/** A grid of card tiles linking to the card pages, rarest first. */
function tiles(cards: CardView[], up: string, labels: Map<string, string>) {
  return `<ul class="tiles">${[...cards].sort(byRarity).map(c => {
    const src = imagePath(c)
    const img = src ? `<img src="${esc(src.startsWith('http') ? src : up + src)}" alt="${esc(labels.get(c.id)!)}" width="240" height="335" loading="lazy" decoding="async" referrerpolicy="no-referrer" />` : '<span class="noimg"></span>'
    return `<li><a href="${up}${cardPath(c)}">${img}<span class="t-name">${esc(c.name)}</span><span class="t-meta">${esc(c.cardNumber)} · ${esc(c.variant)}</span>${c.description ? `<span class="t-desc">${esc(c.description)}</span>` : ''}<span class="t-pop">${esc(popText(c))}</span>${psaOf(c) ? `<span class="t-psa">PSA graded ${n(psaOf(c)!.total)}</span>` : ''}</a></li>`
  }).join('\n')}</ul>`
}

const hubLink = (h: Hub, up: string, short = false) => `<a href="${up}${h.path}">${esc(short ? h.name : hubTitle(h))}</a> <span class="n">${h.cards.length}</span>`

export function hubTitle(h: Hub) {
  if (h.kind === 'set') return h.key === 'P' ? 'P promo cards' : `${h.key} prize cards`
  if (h.kind === 'character') return `${h.key} prize cards`
  return `Cards by ${h.key}`
}

// ---- Set / character / artist pages ----

function hubIntro(h: Hub, up: string, labels: Map<string, string>) {
  const cards = h.cards
  const variants = new Map<string, number>()
  for (const c of cards) variants.set(c.variant, (variants.get(c.variant) ?? 0) + 1)
  const vs = list([...variants].sort((a, b) => b[1] - a[1]).map(([v, k]) => `${k} ${v.toLowerCase()}`))
  const kinds = [...new Set(cards.flatMap(c => c.obtain.map(o => o.event.kind)))].map(k => KIND_NAME[k])
  const events = new Set(cards.flatMap(c => c.obtain.map(o => o.event.id))).size
  const counted = cards.filter(c => c.population !== null)
  const total = counted.reduce((s, c) => s + c.population!, 0)
  const rarest = [...cards].sort(byRarity)[0]
  const what = h.kind === 'set'
    ? (h.key === 'P' ? `OPGrails lists ${n(cards.length)} versions of P-numbered promo cards that were given out as prizes at official One Piece Card Game events` : `OPGrails lists ${n(cards.length)} prize versions of cards numbered ${h.key}-xxx that were given out at official One Piece Card Game events`)
    : h.kind === 'character'
    ? `OPGrails lists ${n(cards.length)} prize and promo versions of ${h.key} cards given out at official One Piece Card Game events`
    : `${h.key} is credited as the illustrator on ${n(cards.length)} of the prize cards OPGrails tracks`
  const out = [`${esc(what)}: ${esc(vs)}.`]
  if (kinds.length) out.push(`They come from ${plural(events, 'event page', 'event pages')}, covering ${esc(list(kinds))}.`)
  if (rarest && rarity(rarest) !== Infinity) out.push(`The rarest is <a href="${up}${cardPath(rarest)}">${esc(labels.get(rarest.id)!)}</a>, with ${esc(popTextEst(rarest))}.`)
  if (counted.length > 1) out.push(`The ${n(counted.length)} with a counted population add up to ${plural(total, 'copy', 'copies')}.`)
  const graded = cards.map(psaOf).filter((g): g is GradedPop => !!g)
  if (graded.length) out.push(`PSA has graded ${plural(graded.reduce((s, g) => s + g.total, 0), 'copy', 'copies')} of ${graded.length === 1 ? 'one of them' : `${n(graded.length)} of them`} (<a href="${up}${PSA_PATH}">PSA population</a>).`)
  return `<p class="lead">${out.join(' ')}</p>
      <p class="note">Cards are sorted rarest first. Each count is worked out from the prize tiers on the official event pages. <a href="${up}${ABOUT_PATH}#counts">How the counts work</a>.</p>`
}

function hubPage(h: Hub, hubs: Hub[], labels: Map<string, string>): SitePage {
  const up = '../../'
  const others = (kind: HubKind) => {
    const set = new Set(h.cards.flatMap(c => hubsForCard(c, hubs)).filter(x => x.kind === kind && x !== h))
    return hubs.filter(x => set.has(x))
  }
  const related: [string, Hub[]][] = h.kind === 'set'
    ? [['Characters in this set', others('character')], ['Illustrators', others('artist')]]
    : h.kind === 'character'
    ? [['Sets', others('set')], ['Illustrators', others('artist')]]
    : [[`Characters drawn by ${h.key}`, others('character')], ['Sets', others('set')]]
  const relHtml = related.filter(([, xs]) => xs.length).map(([t, xs]) => `      <section class="related"><h2>${esc(t)}</h2><ul class="chips">${xs.map(x => `<li>${hubLink(x, up)}</li>`).join('')}</ul></section>`).join('\n')
  const title = hubTitle(h)
  const heading = h.kind === 'set' ? (h.key === 'P' ? 'P promo prize cards' : `${h.key} prize cards`) : h.kind === 'character' ? `${h.key} prize and promo cards` : `Prize cards illustrated by ${h.key}`
  // Set and character pages are named the way people search: "OP08 card population", "Luffy PSA pop".
  const subject = h.kind === 'set' ? (h.key === 'P' ? 'One Piece P promo' : `One Piece ${h.key}`) : `${h.key} One Piece`
  const pageTitle = h.kind === 'artist' ? `${h.key}: One Piece prize cards they illustrated | OPGrails` : `${subject} Card Population & PSA Pop | OPGrails`
  const rarest = [...h.cards].sort(byRarity)[0]
  const description = `${h.kind === 'artist' ? '' : `${subject} card population: `}${h.cards.length} One Piece Card Game ${h.kind === 'artist' ? `prize cards illustrated by ${h.key}` : heading.replace(/ cards$/, ' cards')}, with how many copies of each were given out${rarest && rarity(rarest) !== Infinity ? `. Rarest: ${rarest.name} ${rarest.cardNumber} ${rarest.variant} (${popText(rarest)})` : ''}.`
  const url = SITE_URL + h.path
  const html = page({
    path: h.path, title: pageTitle, description,
    crumbs: [{ name: 'Browse', path: BROWSE_PATH }, { name: title, path: h.path }],
    ld: [{
      '@type': 'CollectionPage', '@id': url, url, name: heading, description, inLanguage: 'en', isPartOf: { '@id': `${SITE_URL}#website` },
      mainEntity: { '@type': 'ItemList', numberOfItems: h.cards.length, itemListElement: [...h.cards].sort(byRarity).map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE_URL + cardPath(c), name: labels.get(c.id) })) },
    }],
    body: `      <h1>${esc(h.kind === 'artist' ? heading : `${subject} card population`)}</h1>
      <p class="note">${esc(heading)}: how many copies of each were given out, with PSA graded counts where known.</p>
      ${hubIntro(h, up, labels)}
      ${tiles(h.cards, up, labels)}
${relHtml}
      <p class="more"><a href="${up}${BROWSE_PATH}">Browse all sets, characters and artists</a></p>`,
  })
  return { path: h.path, html, lastmod: lastRead(h.cards) ?? '' }
}

const setOrder = (a: Hub, b: Hub) => {
  const rank = (k: string) => ['OP', 'EB', 'ST', 'PRB', 'P'].indexOf(k.replace(/\d+$/, ''))
  return rank(a.key) - rank(b.key) || a.key.localeCompare(b.key, 'en', { numeric: true })
}

function browsePage(cards: CardView[], hubs: Hub[]): SitePage {
  const up = '../'
  const of = (k: HubKind) => hubs.filter(h => h.kind === k)
  const sets = of('set').sort(setOrder)
  const chars = of('character').sort((a, b) => a.key.localeCompare(b.key))
  const artists = of('artist').sort((a, b) => a.key.localeCompare(b.key))
  const top = (k: HubKind) => of(k).sort((a, b) => b.cards.length - a.cards.length).slice(0, 3).map(h => h.key)
  const description = `Browse ${cards.length} One Piece Card Game prize cards by set (${sets.length}), character (${chars.length}) or illustrator (${artists.length}), with how many copies of each were given out.`
  const html = page({
    path: BROWSE_PATH, title: 'Browse One Piece prize cards by set, character and artist | OPGrails', description,
    crumbs: [{ name: 'Browse', path: BROWSE_PATH }],
    ld: [{ '@type': 'CollectionPage', '@id': SITE_URL + BROWSE_PATH, url: SITE_URL + BROWSE_PATH, name: 'Browse One Piece prize cards', description, inLanguage: 'en', isPartOf: { '@id': `${SITE_URL}#website` } }],
    body: `      <h1>Browse One Piece prize cards</h1>
      <p class="lead">Every prize card on OPGrails, grouped by the set its card number comes from, the character on it, and the artist credited on it. Groups with one card only are left out; <a href="${up}">the full list</a> has every card. The characters with the most prize versions are ${esc(list(top('character')))}.</p>
      <section class="related"><h2 id="sets">Sets</h2><ul class="chips">${sets.map(h => `<li>${hubLink(h, up, true)}</li>`).join('')}</ul></section>
      <section class="related"><h2 id="characters">Characters</h2><ul class="chips">${chars.map(h => `<li>${hubLink(h, up, true)}</li>`).join('')}</ul></section>
      <section class="related"><h2 id="artists">Artists</h2><ul class="chips">${artists.map(h => `<li>${hubLink(h, up, true)}</li>`).join('')}</ul></section>`,
  })
  return { path: BROWSE_PATH, html, lastmod: lastRead(cards) ?? '' }
}

// ---- About ----

function aboutPage(cards: CardView[]): SitePage {
  const up = '../'
  const events = new Map(cards.flatMap(c => c.obtain.map(o => [o.event.id, o.event] as const)))
  const dates = [...events.values()].flatMap(e => [...e.locations.map(l => l.date), ...(e.storeEventPeriod ? [e.storeEventPeriod.from] : [])]).filter(Boolean).sort()
  const year = (d?: string) => d?.slice(0, 4) ?? ''
  const counted = cards.filter(c => c.population !== null).length
  const estimated = cards.filter(c => c.population === null && c.estimate).length
  const unknown = cards.filter(c => c.population === null && !c.estimate).length
  const read = lastRead(cards)
  const readText = read ? new Date(read + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : ''
  const description = `What OPGrails is and how it counts One Piece Card Game prize cards: ${cards.length} cards from ${events.size} official event pages, with how each population is worked out.`
  const html = page({
    path: ABOUT_PATH, title: 'About OPGrails and how prize card counts work | OPGrails', description,
    crumbs: [{ name: 'About', path: ABOUT_PATH }],
    ld: [{ '@type': 'AboutPage', '@id': SITE_URL + ABOUT_PATH, url: SITE_URL + ABOUT_PATH, name: 'About OPGrails', description, inLanguage: 'en', isPartOf: { '@id': `${SITE_URL}#website` } }],
    body: `      <article class="prose">
      <h1>About OPGrails</h1>
      <p class="lead">OPGrails answers one question for One Piece Card Game collectors: how many copies of a prize card were given out? It covers ${n(cards.length)} prize and promo cards from ${n(events.size)} official English event pages, from ${year(dates[0])} to ${year(dates[dates.length - 1])}, and works out a population for each one.</p>
      <p>Prize cards are handed out at official events: to players who reach a placing, such as a Treasure Cup Top 64, a Regionals Champion or a Championship Finals Trophy, or in prize packs given at the Championship Finals. How many exist is rarely published. OPGrails counts them from what the official site does publish: how many events were held, and what each placing receives.</p>

      <h2 id="counts">How the counts work</h2>
      <p><strong>Copies = players who reach the prize tier × copies each player gets × number of events.</strong></p>
      <p>For example, a card given to the Top 8 at 40 Regionals counts as 8 × 1 × 40 = 320 copies. Counts assume every event fills each prize tier, and tiers stack: the Top 8 also get the Top 16 prizes. When a card is given out in more than one way, the lines are added together. Each card page lists every line and links to the event page it was counted from.</p>
      <p>Of the ${n(cards.length)} cards, ${n(counted)} have a counted population, ${n(estimated)} only have an estimate and ${n(unknown)} can't be counted from what is published.</p>

      <h2>Estimates</h2>
      <p>Some events don't say how many times they were held, so those lines are shown as estimates, kept apart from the counted figure:</p>
      <ul>
        <li><strong>Store Championships</strong>: the official site doesn't say how many stores ran one.</li>
        <li><strong>Prize walls</strong>: lower-tier items (alt arts, single promos, Regional Finalist Card Sets) at up to 4 per venue-day, high-tier items (serial cards, jumbo cards, uncut sheets) at 1.</li>
        <li><strong>Side tournaments</strong> that only list a Champion prize: about 2 per venue (range 1 to 4).</li>
        <li><strong>Random Championship packs</strong>: every card in a pack is assumed to have the same chance.</li>
        <li><strong>Store events</strong> (pre-releases, anniversary and winner events): the number of stores isn't published, so these stay unknown.</li>
      </ul>
      <p>Serial-numbered cards show the print run numbered on the card, since that is the most that can exist.</p>

      <h2>Sources</h2>
      <p>Event data is read from the official <a href="https://en.onepiece-cardgame.com/events/" rel="noreferrer">events</a> and <a href="https://en.onepiece-cardgame.com/events/list_end.php" rel="noreferrer">past events</a> pages (English version${readText ? `, last read ${readText}` : ''}). Serial print runs come from the numbering on the official card images, and artist names from the credit printed on each card. Upcoming events that are already announced are included.</p>
      <p id="license">The population figures and event data on OPGrails are free to reuse under the <a href="https://creativecommons.org/licenses/by/4.0/" rel="license noreferrer">Creative Commons Attribution 4.0 (CC BY 4.0)</a> license: credit OPGrails with a link to opgrails.com. This doesn't cover card names and images, which belong to their rights holders.</p>
      <p>OPGrails is an independent fan project. It is not run by or connected to Bandai or the official One Piece Card Game site. Card names and images belong to their rights holders; images load from the official site, and edited previews are labelled on the card.</p>

      <h2>Where to start</h2>
      <ul>
        <li><a href="${up}">All prize cards</a>, with search, filters and sorting by rarity.</li>
        <li><a href="${up}${POPULATION_PATH}">One Piece card population</a>: the rarest cards, counts by set and serial print runs.</li>
        <li><a href="${up}${PSA_PATH}">One Piece PSA population</a>: how many prize cards PSA has graded.</li>
        <li><a href="${up}${BROWSE_PATH}">Browse by set, character or artist</a>.</li>
        <li><a href="${up}${GUIDE_PATH}">How rare are One Piece prize cards?</a> A guide with figures from the data.</li>
      </ul>
      </article>`,
  })
  return { path: ABOUT_PATH, html, lastmod: read ?? '' }
}

// ---- Marketplace ----

function marketPage(): SitePage {
  const up = '../'
  const description = 'How buying and selling on OPGrails works: collectors list their One Piece prize cards for free, buyers ask for a quote, and OPGrails puts you in touch. No fees, no commission.'
  const html = page({
    path: MARKET_PATH, title: 'How the OPGrails marketplace works: buy and sell One Piece prize cards | OPGrails', description,
    crumbs: [{ name: 'How the marketplace works', path: MARKET_PATH }],
    ld: [{ '@type': 'WebPage', '@id': SITE_URL + MARKET_PATH, url: SITE_URL + MARKET_PATH, name: 'How the OPGrails marketplace works', description, inLanguage: 'en', isPartOf: { '@id': `${SITE_URL}#website` } }],
    body: `      <article class="prose">
      <h1>How the marketplace works</h1>
      <p class="lead">Collectors can list the prize cards they want to sell on the card's own page, under the <strong>Sell</strong> tab, and buyers find them under <strong>Buy</strong>. Buyers ask us for a quote, and we put the two sides in touch. That's all we do: we help people find the cards they're looking for.</p>
      <p><strong>OPGrails takes no money.</strong> Listing is free, asking is free, and we take no fee or commission on a sale. We never hold payments or handle the cards. The price, payment and shipping are agreed between the buyer and the seller.</p>

      <h2 id="sell">Selling a card</h2>
      <ol>
        <li><strong>Find your card</strong> on OPGrails, open it and go to the <strong>Sell</strong> tab.</li>
        <li><strong>Click “List your copy”</strong> and add one clear photo of your own card (front), a short description, the condition (raw or graded) and a price estimate, or leave the price empty for “price on request”.</li>
        <li><strong>Add your contact details.</strong> Your email, an optional phone number and notes are only seen by OPGrails, never shown on the site.</li>
        <li><strong>Confirm your email</strong> with the link we send you.</li>
        <li><strong>We check your listing by hand</strong>, usually within a day, and email you when it's live. A listing stays up for 60 days.</li>
        <li><strong>When a buyer is interested</strong>, we email you their question or offer. You answer from the private reply link in that email.</li>
        <li><strong>If you both agree</strong>, we put you in touch, and you arrange payment and shipping directly with the buyer.</li>
      </ol>

      <h2 id="buy">Buying a card</h2>
      <ol>
        <li><strong>Open a card</strong> and go to the <strong>Buy</strong> tab to see the copies collectors have listed, with their photo, condition and price.</li>
        <li><strong>Click “Get Quote”</strong> and send us your question or offer, with your name and email.</li>
        <li><strong>We check with the seller</strong> and email you back, usually within a day or two. Your details are not shown to the seller.</li>
        <li><strong>If you both agree</strong>, we put you in touch, and you arrange payment and shipping directly with the seller.</li>
      </ol>

      <h2 id="request">Requesting a card nobody is selling</h2>
      <ol>
        <li><strong>Open the card</strong>, go to the <strong>Buy</strong> tab and click <strong>“Request this card”</strong>.</li>
        <li><strong>Say what you want</strong>: any condition, raw, or graded (with the lowest grade you'd take), and the most you'd pay, or leave it open to offers.</li>
        <li><strong>Confirm your email.</strong> We check your request by hand and email you when it's live. Only your nickname, condition, budget and note are shown.</li>
        <li><strong>A collector who has one</strong> sees your request under the card's <strong>Sell</strong> tab, clicks <strong>“I have one”</strong> and sends us their price. We pass it on to you, and if you both agree, we put you in touch.</li>
      </ol>

      <h2 id="events">Best: meet at a big event</h2>
      <p>We recommend doing the deal in person at a big event, such as a Regionals, a Treasure Cup or another large tournament. You can check the card with your own eyes before any money changes hands. If you can't meet, pay with a method that protects buyers and ship with tracking.</p>

      <h2>Good to know</h2>
      <ul>
        <li>Every listing is checked by a person before it goes live, but we don't hold or inspect the cards. Look closely at the photo, and ask for more photos if you need them.</li>
        <li>Listings can't contain links, emails or phone numbers. Buyers and sellers reach each other through OPGrails until they agree.</li>
        <li>Contact details are only used for the listing or request, and are deleted 6 months after it ends.</li>
        <li>Each person can have up to 3 open listings and 3 open requests at a time. Requests stay up for 60 days.</li>
      </ul>
      <h2 id="responsibility">Our responsibility</h2>
      <p>OPGrails only puts buyers and sellers in touch. We are not part of any sale, and we take no responsibility for deals made between users. That covers the price, payment, shipping and delivery, the condition or authenticity of a card, and any dispute, loss or damage. Listings and requests are written by users: we check them before they go live, but we can't guarantee they are accurate. Buyers and sellers deal with each other at their own risk.</p>

      <p>See everything listed now: <a href="${up}${FOR_SALE_PATH}">cards for sale</a> and <a href="${up}${WANTED_PATH}">cards wanted</a>.</p>
      <p>Questions? Write to <a href="mailto:info@opgrails.com">info@opgrails.com</a>.</p>
      <p><a href="${up}">Browse all prize cards</a></p>
      </article>`,
  })
  return { path: MARKET_PATH, html, lastmod: '' }
}

// ---- Marketplace lists: everything for sale, everything wanted ----
// The listings change every day, so the page is a shell and a small script fills it from the API
// (GET /api/market) and the card list the build writes (market-cards.json).

function marketListPage(kind: 'sale' | 'wanted', cards: CardView[], labels: Map<string, string>): SitePage {
  const sale = kind === 'sale'
  const path = sale ? FOR_SALE_PATH : WANTED_PATH
  const up = '../'
  const h1 = sale ? 'One Piece prize cards for sale' : 'One Piece prize cards wanted'
  const description = sale
    ? 'Every One Piece prize card collectors are selling on OPGrails right now, with photos, condition and price. Checked by hand, no fees.'
    : 'One Piece prize cards collectors are looking for on OPGrails, with the condition they want and what they would pay. Have one? Let us know.'
  const lead = sale
    ? `Copies listed by collectors, newest first. Open a card and click <strong>Get Quote</strong> to ask about it. OPGrails takes no fee. <a href="${up}${MARKET_PATH}">How it works</a>`
    : `Cards collectors are looking for, newest first. If you have one, open it and click <strong>I have one</strong>. OPGrails takes no fee. <a href="${up}${MARKET_PATH}">How it works</a>`
  const other = sale ? `<a href="${up}${WANTED_PATH}">See the cards collectors want</a>` : `<a href="${up}${FOR_SALE_PATH}">See the cards for sale</a>`
  const empty = sale
    ? 'No cards are listed right now. To sell one, open the card and go to the Sell tab.'
    : 'No open requests right now. To ask for a card, open it, go to the Buy tab and click “Request this card”.'
  const script = `(async () => {
  const API = ${JSON.stringify(MARKET_API)}, SALE = ${sale}, out = document.getElementById('mk-out'), q = document.getElementById('mk-q')
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const money = (n, cur) => n.toLocaleString('en-GB', { style: 'currency', currency: cur, maximumFractionDigits: n % 1 ? 2 : 0 })
  const day = iso => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  const say = t => { out.innerHTML = '<p class="note">' + t + '</p>' }
  if (!API) return say('The marketplace is not available right now.')
  let data, cards
  try {
    ;[data, cards] = await Promise.all([fetch(API + '/api/market').then(r => r.json()), fetch(${JSON.stringify(up + 'market-cards.json')}).then(r => r.json())])
  } catch { return say('Could not load the list. Please check your connection and reload the page.') }
  const byId = new Map(cards.map(c => [c.id, c]))
  const rows = (SALE ? data.listings : data.wanted).filter(x => byId.has(x.cardId))
  const n = document.getElementById('mk-n'); if (n) n.textContent = rows.length ? '(' + rows.length + ')' : ''
  if (!rows.length) return say(${JSON.stringify(empty)})
  const href = c => new URL(c.url).pathname + (SALE ? '#buy' : '#sell')
  const item = x => {
    const c = byId.get(x.cardId)
    if (SALE) return '<li><a href="' + esc(href(c)) + '"><img src="' + esc(x.photo) + '" alt="' + esc(c.label) + ', photo from the seller" loading="lazy" decoding="async" />'
      + '<span class="ml-price">' + (x.price === null ? 'Price on request' : esc(money(x.price, x.currency))) + '</span>'
      + '<span class="ml-cond">' + esc(x.condition === 'graded' ? x.grader + ' ' + x.grade : 'Raw') + '</span>'
      + '<span class="t-name">' + esc(c.label) + '</span><span class="t-desc">' + esc(x.description) + '</span>'
      + '<span class="t-meta">Listed by ' + esc(x.seller) + (x.verified ? ' <span class="ml-ver">✓ Verified</span>' : '') + ' · ' + day(x.listedAt) + '</span></a></li>'
    const cond = x.condition === 'raw' ? 'Raw' : x.condition === 'graded' ? (x.grader || 'Graded') + (x.minGrade ? ' ' + x.minGrade + ' or better' : '') : 'Any condition'
    return '<li><a href="' + esc(href(c)) + '">' + (c.image ? '<img src="' + esc(c.image) + '" alt="' + esc(c.label) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" />' : '<span class="noimg"></span>')
      + '<span class="ml-price">' + (x.maxPrice === null ? 'Open to offers' : 'Up to ' + esc(money(x.maxPrice, x.currency))) + '</span>'
      + '<span class="ml-cond">' + esc(cond) + '</span>'
      + '<span class="t-name">' + esc(c.label) + '</span>' + (x.note ? '<span class="t-desc">' + esc(x.note) + '</span>' : '')
      + '<span class="t-meta">Wanted by ' + esc(x.buyer) + (x.verified ? ' <span class="ml-ver">✓ Verified</span>' : '') + ' · ' + day(x.postedAt) + '</span></a></li>'
  }
  const draw = () => {
    const t = q.value.trim().toLowerCase()
    const hit = rows.filter(x => !t || (byId.get(x.cardId).label + ' ' + (x.description ?? x.note ?? '')).toLowerCase().includes(t))
    out.innerHTML = hit.length ? '<ul class="tiles mk-tiles">' + hit.map(item).join('') + '</ul>' : '<p class="note">Nothing matches “' + esc(q.value) + '”.</p>'
  }
  q.hidden = false; q.addEventListener('input', draw); draw()
})()`
  const html = page({
    path, title: `${h1} | OPGrails`, description,
    crumbs: [{ name: sale ? 'Cards for sale' : 'Cards wanted', path }],
    ld: [{ '@type': 'CollectionPage', '@id': SITE_URL + path, url: SITE_URL + path, name: h1, description, inLanguage: 'en', isPartOf: { '@id': `${SITE_URL}#website` } }],
    body: `      <h1>${h1} <span id="mk-n" class="mk-n"></span></h1>
      <p class="note">${lead}</p>
      <input id="mk-q" class="mk-search" type="search" placeholder="Search by card, character or set" aria-label="Search" hidden />
      <div id="mk-out"><p class="note">Loading…</p></div>
      <noscript><p class="note">This list needs JavaScript. You can still open any card and look at its Buy and Sell tabs.</p></noscript>
      <p>${other} · <a href="${up}">Browse all prize cards</a></p>
      <section class="related">
      <h2>${sale ? 'Rare prize cards collectors look for' : 'Rare prize cards worth asking for'}</h2>
      <p class="note">The list above changes every day and can be empty. These are the rarest fully counted prize cards on OPGrails; open one to ${sale ? 'ask about a copy or list your own' : 'see who has one or post a request'}.</p>
      ${tiles(cards.filter(c => fullyCounted(c) && rarity(c) !== Infinity && imagePath(c)).sort(byRarity).slice(0, 12), up, labels)}
      </section>
      <script type="module">
${script}
      </script>`,
  })
  return { path, html, lastmod: '' }
}

// ---- Guide ----

const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2) }

const VARIANT_NOTE: Partial<Record<string, string>> = {
  Trophy: '1st, 2nd and 3rd place Trophy cards at Championship Finals, and the Flame-Flame Fruit Coliseum champions.',
  Champion: 'Champion versions, mostly for Regionals and Finals winners.',
  Finalist: 'Finalist versions, mostly for the Regionals Top 32 and the Finals top cut.',
  'Serial number': 'Each copy carries its own number.',
  'Top 8 alt art': 'Alt arts for the Top 8 of an event.',
  'Top 16 alt art': 'Alt arts for the Top 16 of an event.',
  'Top 32 alt art': 'Alt arts for the Top 32 of an event.',
  'Top 64 alt art': 'Alt arts for the Top 64 of an event.',
  'Winner promo': 'Winner versions of store and side event promos.',
  'Uncut sheet': 'Whole uncut sheets of a set.',
}

function guidePage(cards: CardView[], labels: Map<string, string>): SitePage {
  const up = '../../'
  const link = (c: CardView) => `<a href="${up}${cardPath(c)}">${esc(labels.get(c.id)!)}</a>`
  const counted = cards.filter(c => c.population !== null && !c.populationOverride)
  const pops = counted.map(c => c.population!)
  const med = median(pops)
  const under = (k: number) => counted.filter(c => c.population! <= k).length
  const singles = counted.filter(c => c.population === 1)
  const estimated = cards.filter(c => c.population === null && c.estimate)
  const unknown = cards.filter(c => c.population === null && !c.estimate)
  const estRandom = estimated.filter(c => c.obtain.some(o => o.tier.random)).length

  const byVariant = new Map<string, CardView[]>()
  for (const c of counted) byVariant.set(c.variant, [...(byVariant.get(c.variant) ?? []), c])
  const rows = [...byVariant].filter(([, xs]) => xs.length >= 2)
    .map(([v, xs]) => ({ v, xs: [...xs].sort(byRarity), med: median(xs.map(c => c.population!)) }))
    .sort((a, b) => a.med - b.med)
  const table = `<div class="table"><table>
        <thead><tr><th>Prize type</th><th>Cards counted</th><th>Median copies</th><th>Rarest</th><th>Most copies</th></tr></thead>
        <tbody>${rows.map(r => `<tr><th scope="row">${esc(r.v)}${VARIANT_NOTE[r.v] ? `<small>${esc(VARIANT_NOTE[r.v]!)}</small>` : ''}</th><td>${n(r.xs.length)}</td><td>${n(r.med)}</td><td>${link(r.xs[0])}<small>${esc(popText(r.xs[0]))}</small></td><td>${link(r.xs[r.xs.length - 1])}<small>${esc(popText(r.xs[r.xs.length - 1]))}</small></td></tr>`).join('\n')}</tbody>
      </table></div>`

  const rarest = counted.filter(fullyCounted).sort(byRarity).slice(0, 15)
  const serials = cards.filter(c => c.variant === 'Serial number' && c.printRun).sort((a, b) => a.printRun! - b.printRun!)
  const sales = facts.filter(f => f.text.startsWith('Big sale:') && f.source)
  const cardById = new Map(cards.map(c => [c.id, c]))
  const commonest = [...counted].sort(byRarity).pop()

  const description = `Half of the ${counted.length} counted One Piece Card Game prize cards on OPGrails had ${med} copies or fewer given out, and ${singles.length} exist as a single copy. Rarity by prize type, the rarest cards and serial print runs.`
  const read = lastRead(cards) ?? ''
  const url = SITE_URL + GUIDE_PATH
  const title = 'How rare are One Piece tournament prize cards?'
  const html = page({
    path: GUIDE_PATH, title: `${title} | OPGrails`, description, type: 'article',
    crumbs: [{ name: 'How rare are prize cards?', path: GUIDE_PATH }],
    ld: [{
      '@type': 'Article', '@id': url, url, headline: title, description, inLanguage: 'en', isPartOf: { '@id': `${SITE_URL}#website` },
      ...(read ? { dateModified: read } : {}), author: { '@type': 'Organization', name: 'OPGrails', url: SITE_URL }, publisher: { '@type': 'Organization', name: 'OPGrails', url: SITE_URL },
      image: `${SITE_URL}og-image.jpg`,
    }],
    body: `      <article class="prose">
      <h1>${esc(title)}</h1>
      <p class="lead">Of the ${n(counted.length)} prize cards on OPGrails with a counted population, half had <strong>${n(med)} copies or fewer</strong> given out. ${n(under(50))} had 50 or fewer, and ${n(singles.length)} exist as a <strong>single copy</strong>.</p>
      <p>All figures on this page come from the site's own data and update with it. They are counted from the official English event pages, and include announced events that haven't happened yet.</p>

      <h2>How the count works</h2>
      <p>Prize cards go to players who reach a placing at an official event. The number given out is: <strong>players in the prize tier × copies each × number of events</strong>. A Top 8 alt art at 40 Regionals is 8 × 1 × 40 = 320 copies. The count assumes every event fills each tier, so it is the most that could have been handed out at the listed events: an event short of players hands out fewer. <a href="${up}${ABOUT_PATH}#counts">More on how the counts work</a>.</p>

      <h2>Rarity by prize type</h2>
      <p>The type of prize matters more than anything else. Cards for the very top placings are given to one or two players per event; alt arts for a Top 64 go to many more.</p>
      ${table}
      <p class="note">Only cards with a counted population are included. “At least” means some ways to get the card can't be counted, so the real figure is higher. Serial-numbered cards, whose figure is their print run, are covered below.</p>

      <h2>The rarest prize cards</h2>
      <p>The ${rarest.length} prize cards with the lowest counted population:</p>
      <ol class="rank">${rarest.map(c => `<li>${link(c)}: ${esc(popTextEst(c))}${c.obtain[0] ? ` <small>(${esc(c.obtain[0].event.name)})</small>` : ''}</li>`).join('')}</ol>
      ${commonest ? `<p>At the other end, the most handed-out counted prize card is ${link(commonest)}, with ${esc(popText(commonest))}.</p>` : ''}

      ${serials.length ? `<h2>Serial-numbered cards</h2>
      <p>Serial cards are numbered on the card itself, so the print run is the most that can exist. The ${serials.length} on OPGrails, smallest run first:</p>
      <ul>${serials.map(c => `<li>${link(c)}: numbered out of ${n(c.printRun!)}</li>`).join('')}</ul>` : ''}

      <h2>Where the count is uncertain</h2>
      <ul>
        <li><strong>${n(estimated.length)} cards only have an estimate.</strong> ${estRandom === estimated.length ? 'All of them come' : `${n(estRandom)} come`} from random Championship packs, where each card in a pack is assumed to have the same chance.${estRandom < estimated.length ? ' The rest come from Store Championships and side events, where the number held isn\'t published.' : ''}</li>
        <li><strong>${n(unknown.length)} cards can't be counted</strong>, mostly store event promos: the official site doesn't say how many stores took part.</li>
        <li>Counts are copies given out, not copies that survive or have been graded.</li>
      </ul>

      ${sales.length ? `<h2>What the rarest ones sell for</h2>
      <p>A few public sales of low-population cards, as reported by the sources linked:</p>
      <ul>${sales.map(f => { const c = f.cardId ? cardById.get(f.cardId) : undefined; return `<li>${esc(f.text.replace(/^Big sale: (.)/, (_, a: string) => a.toUpperCase()))}${c ? ` (${link(c)})` : ''} <small>Source: <a href="${esc(f.source!.url)}" rel="noreferrer">${esc(f.source!.label)}</a></small></li>` }).join('')}</ul>` : ''}

      <h2>Find a card</h2>
      <p>Look up any card on <a href="${up}">the full list</a>, sorted rarest first, or <a href="${up}${BROWSE_PATH}">browse by set, character or artist</a>.</p>
      </article>`,
  })
  return { path: GUIDE_PATH, html, lastmod: read }
}

// ---- Landing pages for "One Piece card population" and "One Piece PSA population" ----

interface Faq { q: string; a: string }
/** Questions and answers as HTML, plus their FAQPage structured data (answers without tags). */
function faqBlock(qs: Faq[], id: string) {
  const html = `<section class="faq"><h2 id="faq">Questions</h2>${qs.map(f => `<h3>${esc(f.q)}</h3><p>${f.a}</p>`).join('\n      ')}</section>`
  const ld = { '@type': 'FAQPage', '@id': `${id}#faq`, mainEntity: qs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, '') } })) }
  return { html, ld }
}

function populationPage(cards: CardView[], hubs: Hub[], labels: Map<string, string>): SitePage {
  const up = '../'
  const url = SITE_URL + POPULATION_PATH
  const link = (c: CardView) => `<a href="${up}${cardPath(c)}">${esc(labels.get(c.id)!)}</a>`
  const counted = cards.filter(c => c.population !== null)
  const total = counted.reduce((s, c) => s + c.population!, 0)
  const events = new Set(cards.flatMap(c => c.obtain.map(o => o.event.id))).size
  const singles = counted.filter(c => c.population === 1 && !c.partial)
  const rarest = cards.filter(c => fullyCounted(c) && rarity(c) !== Infinity).sort(byRarity).slice(0, 25)
  const serials = cards.filter(c => c.printRun).sort((a, b) => a.printRun! - b.printRun! || a.cardNumber.localeCompare(b.cardNumber))
  const graded = cards.filter(c => psaOf(c))
  const gradedTotal = graded.reduce((s, c) => s + psaOf(c)!.total, 0)
  const sets = hubs.filter(h => h.kind === 'set').sort(setOrder)
  const read = lastRead(cards) ?? ''
  const readText = read ? new Date(read + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : ''
  const top = rarest[0]

  const rarestTable = `<div class="table"><table>
        <thead><tr><th>Card</th><th>How it was given out</th><th>Copies given out</th><th>PSA graded</th></tr></thead>
        <tbody>${rarest.map(c => { const g = psaOf(c); return `<tr><td>${link(c)}</td><td>${esc(c.obtain[0] ? `${c.obtain[0].event.name}: ${c.obtain[0].tier.label}` : c.description ?? '')}</td><td>${esc(popTextEst(c))}</td><td>${g ? `${n(g.total)}<small>${n(g.grades['10'] ?? 0)} PSA 10</small>` : '–'}</td></tr>` }).join('\n')}</tbody>
      </table></div>`

  const setRows = sets.map(h => {
    const cs = h.cards.filter(c => c.population !== null)
    const r = [...h.cards].sort(byRarity)[0]
    const g = h.cards.map(psaOf).filter((x): x is GradedPop => !!x)
    return `<tr><th scope="row"><a href="${up}${h.path}">${esc(h.name)}</a></th><td>${n(h.cards.length)}</td><td>${cs.length ? n(cs.reduce((s, c) => s + c.population!, 0)) : '–'}</td><td>${r && rarity(r) !== Infinity ? `${link(r)}<small>${esc(popTextEst(r))}</small>` : '–'}</td><td>${g.length ? n(g.reduce((s, x) => s + x.total, 0)) : '–'}</td></tr>`
  })
  const setTable = `<div class="table"><table>
        <thead><tr><th>Set</th><th>Prize cards</th><th>Copies given out</th><th>Rarest</th><th>PSA graded</th></tr></thead>
        <tbody>${setRows.join('\n')}</tbody>
      </table></div>`

  const faq = faqBlock([
    { q: 'What does population mean for One Piece cards?', a: `A card's population is how many copies of it exist. For prize cards, OPGrails counts how many were given out: players who reach the prize tier × copies each × number of events, read from the official event pages. That is different from the PSA population, which only counts copies sent in for grading.` },
    ...(top ? [{ q: 'What is the rarest One Piece prize card?', a: `Of the cards with a full count, the rarest on OPGrails is ${link(top)}, with ${esc(popText(top))} given out. ${singles.length > 1 ? `${n(singles.length)} prize cards exist as a single copy.` : ''}` }] : []),
    { q: 'What is the print run of One Piece cards?', a: `Bandai doesn't publish print runs for One Piece Card Game booster sets, so nobody outside Bandai knows them. Prize cards are different: they are only given out at events, so the number of copies can be worked out from the event pages.${serials.length ? ` Serial-numbered cards have their print run printed on the card, from ${n(serials[0].printRun!)} to ${n(serials[serials.length - 1].printRun!)} copies.` : ''}` },
    { q: 'How is this different from the PSA population report?', a: `PSA's population report counts copies PSA has graded. It can't tell you how many copies exist, because most cards are never graded. OPGrails shows both side by side: copies given out, and the <a href="${up}${PSA_PATH}">PSA graded population</a> where it is known.` },
    { q: 'How up to date are the counts?', a: `Event data is read from the official English One Piece Card Game events pages${readText ? `, last on ${esc(readText)}` : ''}, and includes events that are announced but haven't happened yet. Graded counts carry the date they were checked.` },
  ], url)

  const description = `One Piece card population: how many copies of ${n(cards.length)} prize cards were given out, from ${n(events)} official events. The rarest cards, counts by set, serial print runs and PSA graded population.`
  const title = 'One Piece card population'
  const html = page({
    path: POPULATION_PATH, title: 'One Piece Card Population: every prize card counted | OPGrails', description, type: 'article',
    crumbs: [{ name: 'One Piece card population', path: POPULATION_PATH }],
    ld: [
      {
        '@type': 'WebPage', '@id': url, url, name: title, description, inLanguage: 'en', isPartOf: { '@id': `${SITE_URL}#website` },
        ...(read ? { dateModified: read } : {}), mainEntity: { '@id': `${url}#dataset` },
      },
      {
        '@type': 'Dataset', '@id': `${url}#dataset`, name: 'One Piece Card Game prize card population',
        description: `How many copies of each One Piece Card Game prize card were given out at official events (${n(cards.length)} cards from ${n(events)} event pages), with PSA graded counts where known.`,
        url, keywords: ['One Piece card population', 'One Piece TCG population', 'One Piece PSA population', 'One Piece print run', 'prize cards', 'promo cards'],
        variableMeasured: ['Copies given out', 'Serial print run', 'PSA graded population'],
        isAccessibleForFree: true, license: 'https://creativecommons.org/licenses/by/4.0/',
        creator: { '@type': 'Organization', name: 'OPGrails', url: SITE_URL }, isBasedOn: 'https://en.onepiece-cardgame.com/events/',
        ...(read ? { dateModified: read } : {}),
      },
      faq.ld,
    ],
    body: `      <article class="prose wide">
      <h1>One Piece card population</h1>
      <p class="lead">How many copies of each One Piece Card Game prize card exist. OPGrails counts ${n(cards.length)} prize and promo cards from ${n(events)} official event pages: the ${n(counted.length)} with a count add up to ${n(total)} copies, ${n(singles.length)} exist as a single copy${graded.length ? `, and PSA has graded ${n(gradedTotal)} copies of ${n(graded.length)} of them` : ''}.</p>
      <p>Every figure on this page is worked out from the site's data at build time${readText ? ` (event pages last read ${esc(readText)})` : ''}. To look up one card, use <a href="${up}">the full card list</a>.</p>

      <h2 id="population">Population, print run and PSA pop</h2>
      <ul>
        <li><strong>Population (copies given out)</strong>: players who reach the prize tier × copies each × number of events. A Top 8 alt art at 40 Regionals is 8 × 1 × 40 = 320 copies. <a href="${up}${ABOUT_PATH}#counts">How the counts work</a>.</li>
        <li><strong>Print run</strong>: Bandai doesn't publish print runs for booster sets. Serial-numbered prize cards are the exception, since the run is printed on each copy (<a href="#print-run">list below</a>).</li>
        <li><strong>PSA population</strong>: how many copies PSA has graded, and at which grade. Always lower than the copies that exist. <a href="${up}${PSA_PATH}">One Piece PSA population for prize cards</a>.</li>
      </ul>

      <h2 id="rarest">The rarest One Piece prize cards</h2>
      <p>The ${rarest.length} cards with the fewest copies given out, among cards where every way to get them can be counted or estimated. Where part of a count is an estimate, the card is ranked by the low end of the estimate.</p>
      ${rarestTable}
      <p class="note">More on rarity by prize type in <a href="${up}${GUIDE_PATH}">How rare are One Piece prize cards?</a></p>

      <h2 id="sets">Population by set</h2>
      <p>Prize cards grouped by the set in their card number. “Copies given out” adds up the cards with a count; cards that can't be counted are left out of the sum.</p>
      ${setTable}

      ${serials.length ? `<h2 id="print-run">Serial-numbered print runs</h2>
      <p>These cards are numbered on the card, so the print run is the most copies that can exist. Smallest run first:</p>
      <ul>${serials.map(c => `<li>${link(c)}: ${n(c.printRun!)} copies${psaOf(c) ? ` <small>(PSA graded ${n(psaOf(c)!.total)})</small>` : ''}</li>`).join('')}</ul>` : ''}

      ${faq.html}

      <h2>Find more</h2>
      <p><a href="${up}${BROWSE_PATH}">Browse by set, character or artist</a> · <a href="${up}${PSA_PATH}">One Piece PSA population</a> · <a href="${up}${GUIDE_PATH}">Rarity guide</a> · <a href="${up}${ABOUT_PATH}">About the data</a></p>
      </article>`,
  })
  return { path: POPULATION_PATH, html, lastmod: read }
}

function psaPage(cards: CardView[], labels: Map<string, string>): SitePage {
  const up = '../'
  const url = SITE_URL + PSA_PATH
  const link = (c: CardView) => `<a href="${up}${cardPath(c)}">${esc(labels.get(c.id)!)}</a>`
  const rows = cards.map(c => ({ c, g: psaOf(c)! })).filter(r => r.g).sort((a, b) => b.g.total - a.g.total || a.c.cardNumber.localeCompare(b.c.cardNumber))
  const total = rows.reduce((s, r) => s + r.g.total, 0)
  const tens = rows.reduce((s, r) => s + (r.g.grades['10'] ?? 0), 0)
  const checked = rows.map(r => r.g.checked).sort().pop() ?? ''
  const checkedText = checked ? new Date(checked + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : ''
  // Share of the copies given out that have been graded: only where the count is complete.
  const shared = rows.filter(r => r.c.population && !r.c.partial && r.g.total <= r.c.population)
  const most = [...shared].sort((a, b) => b.g.total / b.c.population! - a.g.total / a.c.population!)[0]
  const others = cards.flatMap(c => gradedFor(c.id).filter(g => g.grader !== 'PSA').map(g => ({ c, g })))

  const table = `<div class="table"><table>
        <thead><tr><th>Card</th><th>PSA graded</th><th>PSA 10</th><th>PSA 9</th><th>Gem rate</th><th>Copies given out</th><th>Share graded</th></tr></thead>
        <tbody>${rows.map(({ c, g }) => {
          const t = g.grades['10'], nine = g.grades['9']
          const share = c.population && !c.partial && g.total <= c.population ? pct(g.total, c.population) : '–'
          return `<tr><td>${link(c)}</td><td>${n(g.total)}</td><td>${t !== undefined ? n(t) : '–'}</td><td>${nine !== undefined ? n(nine) : '–'}</td><td>${t !== undefined && g.total ? pct(t, g.total) : '–'}</td><td>${esc(popText(c))}</td><td>${share}</td></tr>`
        }).join('\n')}</tbody>
      </table></div>`

  const faq = faqBlock([
    { q: 'What is the PSA population report?', a: 'PSA publishes how many copies of each card it has graded, split by grade. Collectors call it the pop report. A low PSA 10 count makes a graded copy scarcer, but it says little about how many raw copies exist.' },
    { q: 'How many One Piece prize cards has PSA graded?', a: `Of the prize cards OPGrails has PSA figures for (${n(rows.length)} cards), PSA has graded ${n(total)} copies, ${n(tens)} of them PSA 10 (${total ? pct(tens, total) : '0%'}).` },
    { q: 'Why compare PSA population with copies given out?', a: `It shows how much of a card is already graded. ${most ? `For ${link(most.c)}, PSA has graded ${n(most.g.total)} of ${esc(popText(most.c))} given out (${pct(most.g.total, most.c.population!)}), the highest share on this page. ` : ''}A card with few copies given out and few graded may still have raw copies to come.` },
  ], url)

  const description = `One Piece PSA population for ${n(rows.length)} prize cards: ${n(total)} copies graded, ${n(tens)} PSA 10. PSA 10 and 9 counts, gem rate and how many of the copies given out have been graded.`
  const html = page({
    path: PSA_PATH, title: 'One Piece PSA Population: graded prize card counts | OPGrails', description, type: 'article',
    crumbs: [{ name: 'One Piece card population', path: POPULATION_PATH }, { name: 'PSA population', path: PSA_PATH }],
    ld: [
      {
        '@type': 'WebPage', '@id': url, url, name: 'One Piece PSA population', description, inLanguage: 'en', isPartOf: { '@id': `${SITE_URL}#website` },
        ...(checked ? { dateModified: checked } : {}),
      },
      faq.ld,
    ],
    body: `      <article class="prose wide">
      <h1>One Piece PSA population</h1>
      <p class="lead">PSA graded counts for ${n(rows.length)} One Piece Card Game prize cards, next to how many copies were given out. PSA has graded ${n(total)} copies of these cards, and ${n(tens)} of them (${total ? pct(tens, total) : '0%'}) are PSA 10.</p>
      <p>Counts are read from PSA's population report${checkedText ? `, most recently on ${esc(checkedText)}` : ''}. “Share graded” is PSA graded ÷ copies given out, shown only where every copy can be counted. Copies given out are worked out from the official event pages (<a href="${up}${POPULATION_PATH}">One Piece card population</a>).</p>
      ${rows.length ? table : '<p>No PSA figures yet.</p>'}
      ${others.length ? `<h2 id="other-graders">BGS and CGC</h2>
      <ul>${others.map(({ c, g }) => `<li>${link(c)}: ${g.grader} graded ${n(g.total)}${g.grades['10'] !== undefined ? `, ${n(g.grades['10'])} ${g.grader} 10` : ''}</li>`).join('')}</ul>` : ''}

      ${faq.html}

      <h2>Find more</h2>
      <p><a href="${up}${POPULATION_PATH}">One Piece card population</a> · <a href="${up}${BROWSE_PATH}">Browse by set, character or artist</a> · <a href="${up}${GUIDE_PATH}">Rarity guide</a></p>
      </article>`,
  })
  return { path: PSA_PATH, html, lastmod: checked }
}

export function sitePages(cards: CardView[], hubs: Hub[], labels: Map<string, string>): SitePage[] {
  return [
    populationPage(cards, hubs, labels),
    psaPage(cards, labels),
    browsePage(cards, hubs),
    aboutPage(cards),
    marketPage(),
    marketListPage('sale', cards, labels),
    marketListPage('wanted', cards, labels),
    guidePage(cards, labels),
    ...[...hubs].sort((a, b) => a.kind === 'set' && b.kind === 'set' ? setOrder(a, b) : 0).map(h => hubPage(h, hubs, labels)),
  ]
}
