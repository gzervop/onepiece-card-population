// Vite build step: after the app is built, writes one static HTML page per card at
// dist/card/<slug>/index.html (own title, description, link preview and structured data),
// adds crawlable links to every card on the home page, and writes sitemap.xml and 404.html.
// GitHub Pages has no server, so each page is a real file; the app then opens that card's panel.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin, ResolvedConfig } from 'vite'
import { type Hub, buildHubs, hubsForCard } from '../src/lib/hubs.ts'
import { buildCards, type CardView } from '../src/lib/population.ts'
import { gradedFor } from '../src/lib/psa.ts'
import { SITE_URL, cardDescription, cardLabels, cardPath, cardTitle, populationPhrase } from '../src/lib/seo.ts'
import { COLLECTION_PATH, WISHLIST_PATH, cardCode } from '../src/lib/share-code.ts'
import { ABOUT_PATH, BROWSE_PATH, GUIDE_PATH, POPULATION_PATH, PSA_PATH, esc, hubTitle, imagePath, ldJson, sitePages } from './site-pages.ts'

const absImage = (c: CardView) => { const p = imagePath(c); return p ? (p.startsWith('http') ? p : SITE_URL + p.replace(/^\.?\//, '')) : '' }

/** Replaces a tag in the head, found by its attribute (e.g. property="og:title"). */
function setMeta(html: string, attr: string, key: string, content: string) {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`)
  if (!re.test(html)) throw new Error(`card pages: <meta ${attr}="${key}"> not found in index.html`)
  return html.replace(re, `$1${esc(content)}$2`)
}
function setOnce(html: string, re: RegExp, value: string, what: string) {
  if (!re.test(html)) throw new Error(`card pages: ${what} not found in index.html`)
  return html.replace(re, value)
}
const ROOT_RE = /<div id="root"[^>]*>[\s\S]*?<\/div>\s*(?=<noscript>)/

function cardBody(c: CardView, related: CardView[], up: string, labels: Map<string, string>, hubs: Hub[]) {
  const pop = populationPhrase(c)
  const src = imagePath(c)
  const img = src ? `<img src="${esc(src.startsWith('http') ? src : up + src)}" alt="${esc(`${c.name} ${c.cardNumber} ${c.variant}`)}" width="300" referrerpolicy="no-referrer" />` : ''
  const lines = c.obtain.map(o => {
    const n = o.copies !== null ? `${o.copies.toLocaleString('en-US')} ${o.copies === 1 ? 'copy' : 'copies'}` : o.est ? `about ${o.est.mid.toLocaleString('en-US')} copies (estimate)` : 'not countable'
    return `<li><a href="${esc(o.event.url)}" rel="noreferrer">${esc(o.event.name)}</a>: ${esc(o.tier.label)}, ${n}</li>`
  })
  const graded = gradedFor(c.id).map(g => {
    const grade = (k: string) => g.grades[k] !== undefined ? `, ${g.grades[k].toLocaleString('en-US')} ${g.grader} ${k}` : ''
    return `<li>${g.grader}: ${g.total.toLocaleString('en-US')} graded${grade('10')}${grade('9')} <small>(checked ${esc(g.checked)})</small></li>`
  })
  for (const o of c.otherSources ?? []) lines.push(`<li>${o.url ? `<a href="${esc(o.url)}" rel="noreferrer">${esc(o.label)}</a>` : esc(o.label)}: not countable</li>`)
  return `<div id="root" data-prerender>
      <article class="seo-card">
        <p><a href="${up}">OPGrails</a> › <a href="${up}${POPULATION_PATH}">One Piece card population</a></p>
        <h1>${esc(labels.get(c.id)!)}</h1>
        ${img}
        ${c.description ? `<p>${esc(c.description)}</p>` : ''}
        <p>Population: <strong>${pop ? esc(pop) : 'unknown'}</strong>${c.printRun ? ` of ${c.printRun.toLocaleString('en-US')} printed` : ''}.</p>
        ${c.artist ? `<p>Illustrated by ${esc(c.artist)}.</p>` : ''}
        ${graded.length ? `<h2>PSA population and graded copies</h2>\n        <ul>${graded.join('')}</ul>\n        <p><a href="${up}${PSA_PATH}">One Piece PSA population for all prize cards</a></p>` : ''}
        ${lines.length ? `<h2>How to get it</h2>\n        <ul>${lines.join('')}</ul>` : ''}
        ${related.length ? `<h2>Other versions of this card</h2>\n        <ul>${related.map(r => `<li><a href="${up}${cardPath(r)}">${esc(labels.get(r.id)!)}</a></li>`).join('')}</ul>` : ''}
        ${hubs.length ? `<h2>More like this</h2>\n        <ul>${hubs.map(h => `<li><a href="${up}${h.path}">${esc(hubTitle(h))}</a></li>`).join('')}</ul>` : ''}
        <p><a href="${up}${POPULATION_PATH}">One Piece card population</a> · <a href="${up}${BROWSE_PATH}">Browse by set, character or artist</a> · <a href="${up}${GUIDE_PATH}">How rare are prize cards?</a> · <a href="${up}${ABOUT_PATH}">About</a></p>
      </article>
    </div>
    `
}

function cardPage(base: string, c: CardView, related: CardView[], labels: Map<string, string>, hubs: Hub[], og: string | undefined) {
  const label = labels.get(c.id)!
  const url = SITE_URL + cardPath(c)
  const g = gradedFor(c.id)[0]
  const title = cardTitle(label, !!g)
  const desc = cardDescription(c, g)
  const image = absImage(c)
  let html = base
  // Assets are linked relative to the home page ("./assets/..."); card pages sit two folders down.
  html = html.replace(/(href|src)="\.\//g, '$1="../../')
  html = setOnce(html, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`, '<title>')
  html = setMeta(html, 'name', 'description', desc)
  html = setOnce(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`, 'canonical link')
  html = setMeta(html, 'property', 'og:type', 'article')
  html = setMeta(html, 'property', 'og:title', label)
  html = setMeta(html, 'property', 'og:description', desc)
  html = setMeta(html, 'property', 'og:url', url)
  html = setMeta(html, 'name', 'twitter:title', label)
  html = setMeta(html, 'name', 'twitter:description', desc)
  if (og) {
    // Wide preview made by scripts/og-images.ts: keeps the site image's 1200x630 size tags.
    html = setMeta(html, 'property', 'og:image', SITE_URL + og)
    html = setMeta(html, 'property', 'og:image:alt', `${label}: ${populationPhrase(c) ?? 'population'}`)
    html = setMeta(html, 'name', 'twitter:image', SITE_URL + og)
    html = setMeta(html, 'name', 'twitter:image:alt', `${label}: ${populationPhrase(c) ?? 'population'}`)
  } else if (image) {
    // Card art is portrait, so drop the fixed 1200x630 size of the site image and use the tall card preview.
    html = html.replace(/\s*<meta property="og:image:(width|height|type)" content="[^"]*" \/>/g, '')
    html = setMeta(html, 'property', 'og:image', image)
    html = setMeta(html, 'property', 'og:image:alt', `${c.name} ${c.cardNumber} ${c.variant}`)
    html = setMeta(html, 'name', 'twitter:image', image)
    html = setMeta(html, 'name', 'twitter:image:alt', `${c.name} ${c.cardNumber} ${c.variant}`)
  }
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': url, url, name: title, description: desc, inLanguage: 'en',
        isPartOf: { '@id': `${SITE_URL}#website` },
        ...(image ? { primaryImageOfPage: { '@type': 'ImageObject', url: image } } : {}),
        about: { '@type': 'Thing', name: `${c.name} ${c.cardNumber}`, description: c.description ?? c.variant, ...(image ? { image } : {}) },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'OPGrails', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'One Piece card population', item: SITE_URL + POPULATION_PATH },
          { '@type': 'ListItem', position: 3, name: label, item: url },
        ],
      },
    ],
  }
  html = setOnce(html, /<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">\n${ldJson(ld)}\n    </script>`, 'structured data')
  return setOnce(html, ROOT_RE, cardBody(c, related, '../../', labels, hubs), 'root element')
}

export function cardPages(): Plugin {
  let config: ResolvedConfig
  return {
    name: 'opgrails-card-pages',
    apply: 'build',
    configResolved(c) { config = c },
    closeBundle() {
      const out = config.build.outDir
      const base = readFileSync(join(out, 'index.html'), 'utf8')
      const cards = buildCards()
      const labels = cardLabels(cards)
      const hubs = buildHubs(cards)
      // Wide link previews, when scripts/og-images.ts has made them (the deploy workflow does).
      const ogFile = join(config.publicDir, 'og', 'manifest.json')
      const og: Record<string, string> = existsSync(ogFile) ? JSON.parse(readFileSync(ogFile, 'utf8')) : {}
      const today = new Date().toISOString().slice(0, 10)
      const urls: { loc: string; lastmod: string }[] = [{ loc: SITE_URL, lastmod: today }]
      for (const c of cards) {
        const related = cards.filter(r => r.id !== c.id && r.cardNumber === c.cardNumber)
        const dir = join(out, cardPath(c))
        mkdirSync(dir, { recursive: true })
        writeFileSync(join(dir, 'index.html'), cardPage(base, c, related, labels, hubsForCard(c, hubs), og[c.id]))
        const read = c.obtain.map(o => o.event.collectedOn).filter(Boolean).sort().pop()
        urls.push({ loc: SITE_URL + cardPath(c), lastmod: read ?? today })
      }
      // Share links for collections use a short code per card: they must be unique.
      const codes = new Map<string, string>()
      for (const c of cards) {
        const code = cardCode(c.id)
        if (codes.has(code)) throw new Error(`collection share codes clash: ${c.id} and ${codes.get(code)} (change cardCode in src/lib/collection.ts)`)
        codes.set(code, c.id)
      }
      // "My Personal Collection" and "My Wishlist": the app draws them; these pages give them their own address and title.
      for (const [path, title, ogTitle, desc] of [
        [COLLECTION_PATH, 'My Personal Collection | OPGrails', 'Check out this One Piece prize card collection', 'The One Piece prize cards in this collection, with how many copies of each were given out.'],
        [WISHLIST_PATH, 'My Wishlist | OPGrails', 'Check out this One Piece prize card wishlist', 'The One Piece prize cards on this wishlist, with how many copies of each were given out.'],
      ]) {
        let html = base.replace(/(href|src)="\.\//g, '$1="../')
        html = setOnce(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`, 'title')
        html = setMeta(html, 'name', 'description', desc)
        html = setMeta(html, 'property', 'og:title', ogTitle)
        html = setMeta(html, 'property', 'og:description', desc)
        html = setMeta(html, 'property', 'og:url', SITE_URL + path)
        // Each visitor's own list: empty for a search engine, so keep it out of the index (Google reported it as a soft 404).
        html = setMeta(html, 'name', 'robots', 'noindex, follow')
        html = html.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${SITE_URL + path}" />`)
        mkdirSync(join(out, path), { recursive: true })
        writeFileSync(join(out, path, 'index.html'), html)
      }
      // Landing pages: browse, sets, characters, artists, about and the rarity guide.
      const pages = sitePages(cards, hubs, labels)
      for (const p of pages) {
        mkdirSync(join(out, p.path), { recursive: true })
        writeFileSync(join(out, p.path, 'index.html'), p.html)
        urls.push({ loc: SITE_URL + p.path, lastmod: p.lastmod || today })
      }
      // Home page: keep the intro and add a plain list of links to every card page, for search engines
      // (the app replaces it as soon as it loads).
      const intro = base.match(ROOT_RE)?.[0].replace(/<\/div>\s*$/, '') ?? '<div id="root" data-prerender>'
      const list = [...cards].sort((a, b) => a.cardNumber.localeCompare(b.cardNumber) || a.name.localeCompare(b.name))
        .map(c => `<li><a href="./${cardPath(c)}">${esc(labels.get(c.id)!)}</a></li>`).join('')
      writeFileSync(join(out, 'index.html'), setOnce(base, ROOT_RE, `${intro}  <p><a href="./${POPULATION_PATH}">One Piece card population</a> · <a href="./${PSA_PATH}">One Piece PSA population</a> · <a href="./${BROWSE_PATH}">Browse by set, character or artist</a> · <a href="./${GUIDE_PATH}">How rare are One Piece prize cards?</a> · <a href="./${ABOUT_PATH}">About OPGrails</a></p>\n      <h2>All prize cards</h2>\n      <ul class="seo-list">${list}</ul>\n    </div>\n    `, 'root element'))
      writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>\n    <loc>${esc(u.loc)}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n  </url>`).join('\n')}
</urlset>
`)
      // Card list for the marketplace control panel and API: checks a listing's card and shows its official image.
      writeFileSync(join(out, 'market-cards.json'), JSON.stringify(cards.map(c => ({ id: c.id, label: labels.get(c.id), image: absImage(c), url: SITE_URL + cardPath(c) }))))
      // Unknown addresses: send people to the home page (the site may also be served from a sub-folder).
      writeFileSync(join(out, '404.html'), `<!doctype html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="robots" content="noindex" /><title>Page not found · OPGrails</title>
<script>var m = location.pathname.match(/^\\/onepiece-card-population\\//); location.replace(m ? m[0] : '/')</script>
</head><body><p>Page not found. <a href="/">Go to OPGrails</a></p></body></html>
`)
      config.logger.info(`card pages: wrote ${cards.length} card pages (${Object.keys(og).length} with wide previews), ${pages.length} landing pages, sitemap.xml and 404.html`)
    },
  }
}
