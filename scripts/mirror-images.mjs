// Copies card images that the official site blocks from other websites
// (Cross-Origin-Resource-Policy: same-site / same-origin) into public/mirror/,
// and writes src/data/mirrored.json so the app shows the local copy.
// Runs in the deploy workflow before the build; copies are not committed to git.
import { writeFileSync, mkdirSync } from 'node:fs'
import { printingImages } from './image-urls.mjs'

const UA = { 'user-agent': 'Mozilla/5.0 (card image mirror)' }
const map = {}
mkdirSync('public/mirror', { recursive: true })
for (const { id, url } of (await printingImages())) {
  try {
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30_000) })
    const corp = (r.headers.get('cross-origin-resource-policy') ?? '').toLowerCase()
    // Close the download when the image isn't copied: open ones kept the deploy waiting after the last image.
    if (!r.ok || !corp || corp === 'cross-origin') { await r.body?.cancel(); continue }
    const ext = (new URL(url).pathname.match(/\.(png|webp|jpe?g|gif)$/i) ?? ['', 'png'])[1].toLowerCase()
    const file = `mirror/${id.replace(/[^\w.-]/g, '_')}.${ext}`
    writeFileSync(`public/${file}`, Buffer.from(await r.arrayBuffer()))
    map[id] = file
    console.log('mirrored', id, '->', file)
  } catch (e) { console.warn('skip', id, e.message) }
}
writeFileSync('src/data/mirrored.json', JSON.stringify(map, null, 2) + '\n')
console.log(Object.keys(map).length, 'images mirrored')
// Don't wait for connections that are still open.
process.exit(0)
