// Build step helpers: static landing pages that need no JavaScript (fast on phones) and are
// written at build time from the site's own data, so every number on them matches the app.
//   /browse/                      all sets, characters and artists
//   /set/<code>/, /character/<name>/, /artist/<name>/   one page per group (src/lib/hubs.ts)
//   /about/                       what the site is and how the counts work
//   /guides/how-rare-are-one-piece-prize-cards/   a rarity guide with figures from the data
import mirrored from '../src/data/mirrored.json' with { type: 'json' }
import { facts } from '../src/data/facts.ts'
import type { EventKind } from '../src/data/types.ts'
import { type Hub, type HubKind, hubsForCard } from '../src/lib/hubs.ts'
import type { CardView } from '../src/lib/population.ts'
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

export interface SitePage { path: string; html: string; lastmod: string }

/** Sort key: counted population, then estimate; unknown last. */
const rarity = (c: CardView) => c.population ?? c.estimate?.mid ?? Infinity
const byRarity = (a: CardView, b: CardView) => rarity(a) - rarity(b) || a.cardNumber.localeCompare(b.cardNumber)
const popText = (c: CardView) => populationPhrase(c) ?? 'count unknown'
const lastRead = (cards: CardView[]) => cards.flatMap(c => c.obtain.map(o => o.event.collectedOn)).filter(Boolean).sort().pop()

const KIND_NAME: Record<EventKind, string> = {
  'Treasure Cup': 'Treasure Cups', 'Flame-Flame Fruit': 'the Flame-Flame Fruit Coliseum', Regionals: 'Regionals',
  'Extra Grand Battle': 'Extra Grand Battles', Finals: 'Championship Finals', 'Store Championship': 'Store Championships',
  'Special event': 'special events', 'Side event': 'side events', 'Random pack': 'random Championship packs', 'Store event': 'store events',
}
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
      <nav>${nav(BROWSE_PATH, 'Browse')}${nav(GUIDE_PATH, 'Rarity guide')}${nav(ABOUT_PATH, 'About')}</nav>
    </header>
    <main>
      <p class="crumbs">${crumbs.slice(0, -1).map(c => `<a href="${up}${c.path}">${esc(c.name)}</a>`).join(' › ')} ›</p>
${s.body}
    </main>
    <footer class="foot">
      <p><a href="${up}">All prize cards</a> · ${nav(BROWSE_PATH, 'Browse by set, character or artist')} · ${nav(GUIDE_PATH, 'How rare are prize cards?')} · ${nav(ABOUT_PATH, 'About OPGrails')}</p>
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
    return `<li><a href="${up}${cardPath(c)}">${img}<span class="t-name">${esc(c.name)}</span><span class="t-meta">${esc(c.cardNumber)} · ${esc(c.variant)}</span>${c.description ? `<span class="t-desc">${esc(c.description)}</span>` : ''}<span class="t-pop">${esc(popText(c))}</span></a></li>`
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
  if (rarest && rarity(rarest) !== Infinity) out.push(`The rarest is <a href="${up}${cardPath(rarest)}">${esc(labels.get(rarest.id)!)}</a>, with ${esc(popText(rarest))}.`)
  if (counted.length > 1) out.push(`The ${n(counted.length)} with a counted population add up to ${plural(total, 'copy', 'copies')}.`)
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
  const pageTitle = h.kind === 'artist' ? `${h.key}: One Piece prize cards they illustrated | OPGrails` : `${heading}: how many exist | OPGrails`
  const rarest = [...h.cards].sort(byRarity)[0]
  const description = `${h.cards.length} One Piece Card Game ${h.kind === 'artist' ? `prize cards illustrated by ${h.key}` : heading.replace(/ cards$/, ' cards')}, with how many copies of each were given out${rarest && rarity(rarest) !== Infinity ? `. Rarest: ${rarest.name} ${rarest.cardNumber} ${rarest.variant} (${popText(rarest)})` : ''}.`
  const url = SITE_URL + h.path
  const html = page({
    path: h.path, title: pageTitle, description,
    crumbs: [{ name: 'Browse', path: BROWSE_PATH }, { name: title, path: h.path }],
    ld: [{
      '@type': 'CollectionPage', '@id': url, url, name: heading, description, inLanguage: 'en', isPartOf: { '@id': `${SITE_URL}#website` },
      mainEntity: { '@type': 'ItemList', numberOfItems: h.cards.length, itemListElement: [...h.cards].sort(byRarity).map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE_URL + cardPath(c), name: labels.get(c.id) })) },
    }],
    body: `      <h1>${esc(heading)}</h1>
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
        <li><a href="${up}${BROWSE_PATH}">Browse by set, character or artist</a>.</li>
        <li><a href="${up}${GUIDE_PATH}">How rare are One Piece prize cards?</a> A guide with figures from the data.</li>
      </ul>
      </article>`,
  })
  return { path: ABOUT_PATH, html, lastmod: read ?? '' }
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

  const rarest = [...counted].sort(byRarity).slice(0, 15)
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
      <ol class="rank">${rarest.map(c => `<li>${link(c)}: ${esc(popText(c))}${c.obtain[0] ? ` <small>(${esc(c.obtain[0].event.name)})</small>` : ''}</li>`).join('')}</ol>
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

export function sitePages(cards: CardView[], hubs: Hub[], labels: Map<string, string>): SitePage[] {
  return [
    browsePage(cards, hubs),
    aboutPage(cards),
    guidePage(cards, labels),
    ...[...hubs].sort((a, b) => a.kind === 'set' && b.kind === 'set' ? setOrder(a, b) : 0).map(h => hubPage(h, hubs, labels)),
  ]
}
