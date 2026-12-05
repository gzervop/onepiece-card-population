// Makes a wide 1200x630 link-preview image for every card (card art on the right, name and
// population on the left), so X, Discord and WhatsApp show the whole card instead of cropping it.
// Runs in the deploy workflow before the build (node --experimental-strip-types scripts/og-images.ts).
// Files go to public/og/ (not committed; the workflow caches them) with a hash of their content in
// the name, so only new or changed cards are drawn again. public/og/manifest.json maps card id to file;
// scripts/card-pages.ts uses it, and falls back to the plain card image for cards missing from it.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp, { type OverlayOptions } from 'sharp'
import { buildCards, type CardView } from '../src/lib/population.ts'
import { cardSlug } from '../src/lib/slugs.ts'

/** Bump to redraw every image after changing the design. */
const VERSION = 1
const W = 1200, H = 630
const OUT = 'public/og'
const FONTS = new URL('./fonts/', import.meta.url).pathname
const NAVY = '#0b1f38', CREAM = '#f3ead6', GOLD = '#e8b43c', MUTE = '#b8c3d1'
const UA = { 'user-agent': 'Mozilla/5.0 (OPGrails link preview builder)' }

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** A block of text as a transparent PNG, wrapped to `width`. */
async function text(markup: string, font: string, file: string, size: number, width: number, spacing = 0) {
  const { data, info } = await sharp({ text: { text: markup, font: `${font} ${size}`, fontfile: join(FONTS, file), width, rgba: true, dpi: 72, spacing } })
    .png().toBuffer({ resolveWithObject: true })
  return { input: data, w: info.width, h: info.height }
}

/** Largest size (from the list) at which the text fits in `maxH`. */
async function fitText(markup: string, font: string, file: string, sizes: number[], width: number, maxH: number, lineHeight = 0) {
  for (const s of sizes) {
    const t = await text(markup, font, file, s, width, Math.round(s * lineHeight))
    if (t.h <= maxH) return t
  }
  const s = sizes[sizes.length - 1]
  return text(markup, font, file, s, width, Math.round(s * lineHeight))
}

function popLines(c: CardView): { big: string; small: string } {
  if (c.population !== null) {
    const n = c.population.toLocaleString('en-US')
    const unit = c.population === 1 ? 'copy' : 'copies'
    if (c.populationOverride?.note.startsWith('Serial print run')) return { big: n, small: `${unit} (serial print run)` }
    const run = c.printRun ? ` (of ${c.printRun.toLocaleString('en-US')} printed)` : ''
    return c.partial ? { big: `${n}+`, small: `${unit} given out, at least${run}` } : { big: n, small: `${unit} given out${run}` }
  }
  if (c.estimate) return { big: `≈${c.estimate.mid.toLocaleString('en-US')}`, small: 'copies given out (estimate)' }
  return { big: 'Unknown', small: 'copies given out' }
}

export async function renderOg(c: CardView, art: Buffer): Promise<Buffer> {
  // Card art: fit in a box on the right, rounded corners, soft shadow.
  const box = { w: 440, h: 560 }
  const card = sharp(art).resize(box.w, box.h, { fit: 'inside' })
  const { data: cardPx, info: ci } = await card.png().toBuffer({ resolveWithObject: true })
  const r = Math.round(Math.min(ci.width, ci.height) * 0.045)
  const mask = Buffer.from(`<svg width="${ci.width}" height="${ci.height}"><rect width="${ci.width}" height="${ci.height}" rx="${r}" fill="#fff"/></svg>`)
  const rounded = await sharp(cardPx).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()
  const cx = W - 70 - ci.width, cy = Math.round((H - ci.height) / 2)
  const shadow = await sharp(Buffer.from(`<svg width="${W}" height="${H}"><rect x="${cx + 6}" y="${cy + 14}" width="${ci.width}" height="${ci.height}" rx="${r}" fill="#000" fill-opacity=".6"/></svg>`)).blur(18).png().toBuffer()

  // Background: the same art, blurred and darkened, darker on the text side.
  const bg = await sharp(art).resize(W, H, { fit: 'cover' }).blur(40).modulate({ saturation: 1.2 }).png().toBuffer()
  const shade = Buffer.from(`<svg width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="${NAVY}" stop-opacity=".97"/><stop offset=".5" stop-color="${NAVY}" stop-opacity=".9"/><stop offset="1" stop-color="${NAVY}" stop-opacity=".55"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/></svg>`)

  // Text column on the left.
  const x = 70, colW = cx - x - 50
  const brand = await text(`<span foreground="${GOLD}">OP</span><span foreground="${CREAM}">Grails</span>`, 'Pirata One', 'PirataOne-Regular.ttf', 54, colW)
  const meta = await text(`<span foreground="${GOLD}" letter_spacing="2048">${xml(`${c.cardNumber}  ·  ${c.variant}`.toUpperCase())}</span>`, 'Inter Bold', 'Inter-Bold.ttf', 24, colW)
  const name = await fitText(`<span foreground="${CREAM}">${xml(c.name)}</span>`, 'Anton', 'Anton-Regular.ttf', [76, 64, 54, 46, 40], colW, 190, -0.22)
  const what = c.description ?? c.obtain[0]?.event.name ?? ''
  const desc = what ? await fitText(`<span foreground="${MUTE}">${xml(what.length > 110 ? what.slice(0, 107) + '…' : what)}</span>`, 'Inter', 'Inter-Regular.ttf', [26, 23, 20], colW, 70) : null
  const p = popLines(c)
  const big = await fitText(`<span foreground="${GOLD}">${xml(p.big)}</span>`, 'Anton', 'Anton-Regular.ttf', [104, 88, 72], colW, 150)
  const small = await text(`<span foreground="${CREAM}">${xml(p.small)}</span>`, 'Inter Bold', 'Inter-Bold.ttf', 26, colW)
  const site = await text(`<span foreground="${MUTE}">opgrails.com · One Piece prize card population</span>`, 'Inter', 'Inter-Regular.ttf', 20, colW)

  let y = 52
  const layers: OverlayOptions[] = [{ input: shade }, { input: shadow }, { input: rounded, left: cx, top: cy }]
  layers.push({ input: brand.input, left: x, top: y }); y += brand.h + 28
  layers.push({ input: meta.input, left: x, top: y }); y += meta.h + 10
  layers.push({ input: name.input, left: x, top: y }); y += name.h + 14
  if (desc) layers.push({ input: desc.input, left: x, top: y })
  // Population sits at the bottom of the column.
  const bottom = H - 48
  layers.push({ input: site.input, left: x, top: bottom - site.h })
  layers.push({ input: small.input, left: x, top: bottom - site.h - 22 - small.h })
  layers.push({ input: big.input, left: x, top: bottom - site.h - 22 - small.h - big.h - 10 })
  return sharp(bg).composite(layers).jpeg({ quality: 80, progressive: true, mozjpeg: true }).toBuffer()
}

async function loadArt(c: CardView): Promise<Buffer> {
  if (!c.imageUrl.startsWith('http')) return readFileSync(join('public', c.imageUrl.replace(/^\.?\//, '')))
  for (let attempt = 0; ; attempt++) {
    try {
      const r = await fetch(c.imageUrl, { headers: UA })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return Buffer.from(await r.arrayBuffer())
    } catch (e) {
      if (attempt >= 2) throw e
      await new Promise(res => setTimeout(res, 1500 * (attempt + 1)))
    }
  }
}

async function main() {
  mkdirSync(OUT, { recursive: true })
  const cards = buildCards()
  const manifest: Record<string, string> = {}
  const todo: { c: CardView; file: string }[] = []
  for (const c of cards) {
    if (!c.imageUrl) continue
    const hash = createHash('sha1').update(JSON.stringify([VERSION, c.imageUrl, c.name, c.cardNumber, c.variant, c.description, c.obtain[0]?.event.name, popLines(c)])).digest('hex').slice(0, 10)
    const file = `og/${cardSlug(c)}-${hash}.jpg`
    if (existsSync(join('public', file))) manifest[c.id] = file
    else todo.push({ c, file })
  }
  let made = 0, failed = 0
  const work = async () => {
    for (let t = todo.shift(); t; t = todo.shift()) {
      try {
        writeFileSync(join('public', t.file), await renderOg(t.c, await loadArt(t.c)))
        manifest[t.c.id] = t.file
        made++
      } catch (e) { failed++; console.warn('skip', t.c.id, (e as Error).message) }
    }
  }
  await Promise.all(Array.from({ length: 6 }, work))
  // Drop images no card uses any more (old versions restored from the cache).
  const keep = new Set(Object.values(manifest).map(f => f.slice(3)))
  let pruned = 0
  for (const f of readdirSync(OUT)) if (f.endsWith('.jpg') && !keep.has(f)) { rmSync(join(OUT, f)); pruned++ }
  writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n')
  console.log(`og images: ${Object.keys(manifest).length} ready (${made} new, ${failed} failed, ${pruned} old removed)`)
}

if (import.meta.url === `file://${process.argv[1]}`) await main()
