// Makes small WebP thumbnails of every card image for the grid, into public/thumbs/,
// and writes src/data/thumbs.json (card id -> file) so the app uses them.
// Runs in the deploy workflow before the build; public/thumbs is cached between runs,
// and a file name includes a hash of the source URL, so only new or changed images are fetched.
// Copies are not committed to git. A card without a thumbnail falls back to the full image.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { printingImages } from './image-urls.mjs'

const WIDTH = 400
const UA = { 'user-agent': 'Mozilla/5.0 (card thumbnail maker)' }
const mirrored = JSON.parse(readFileSync('src/data/mirrored.json', 'utf8'))
const map = {}
let made = 0, kept = 0, failed = 0
mkdirSync('public/thumbs', { recursive: true })

const jobs = (await printingImages()).filter(x => x.url)
async function one({ id, url }) {
  const file = `thumbs/${id.replace(/[^\w.-]/g, '_')}-${createHash('sha1').update(url).digest('hex').slice(0, 8)}.webp`
  if (existsSync(`public/${file}`)) { map[id] = file; kept++; return }
  try {
    const local = mirrored[id] ? `public/${mirrored[id]}` : !/^(https?:)?\/\//.test(url) ? `public/${url.replace(/^\.?\//, '')}` : null
    const buf = local ? readFileSync(local) : await fetch(url, { headers: UA }).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.arrayBuffer() }).then(b => Buffer.from(b))
    await sharp(buf).resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`public/${file}`)
    map[id] = file; made++
  } catch (e) { failed++; console.warn('skip', id, e.message) }
}
for (let i = 0; i < jobs.length; i += 8) await Promise.all(jobs.slice(i, i + 8).map(one))
writeFileSync('src/data/thumbs.json', JSON.stringify(Object.fromEntries(Object.entries(map).sort()), null, 2) + '\n')
console.log(`thumbnails: ${made} made, ${kept} kept from cache, ${failed} failed`)
