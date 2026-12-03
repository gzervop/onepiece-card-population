// Checks every printing's imageUrl and lists the <img> sources on each event page.
// Run in GitHub Actions (the official site is reachable there): node scripts/check-images.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const src = readFileSync('src/data/printings.ts', 'utf8')
const consts = Object.fromEntries([...src.matchAll(/const (\w+) = '([^']+)'/g)].map(m => [m[1], m[2]]))
const urls = []
for (const m of src.matchAll(/id: '([^']+)'[\s\S]*?imageUrl: ([^}\n]+)/g)) urls.push([m[1], m[2]])
for (const m of src.matchAll(/alt\('([^']+)',[^\n]*?, ((?:NEWS|PRIZE) \+ '[^']+')/g)) urls.push([m[1], m[2]])
const resolve = expr => expr.trim().replace(/,$/, '').split('+').map(s => s.trim()).map(s => s.startsWith("'") ? s.slice(1, -1) : consts[s] ?? '').join('')

const UA = { 'user-agent': 'Mozilla/5.0 (card image checker)' }
const lines = ['id\tstatus\tcontent-type\turl']
for (const [id, expr] of urls) {
  const url = resolve(expr)
  let status = 'ERR', type = ''
  let ref = '', policy = ''
  try {
    const r = await fetch(url, { headers: UA }); status = r.status; type = r.headers.get('content-type') ?? ''
    policy = ['cross-origin-resource-policy', 'access-control-allow-origin', 'content-length'].map(h => `${h}=${r.headers.get(h) ?? ''}`).join(' ')
    // Same request as a browser on the live site would send it, with a Referer.
    const r2 = await fetch(url, { headers: { ...UA, referer: 'https://gzervop.github.io/onepiece-card-population/' } }); ref = String(r2.status)
  } catch (e) { status = 'ERR ' + e.message }
  lines.push(`${id}\t${status}\t${type}\t${url}\twithReferer=${ref}\t${policy}`)
}
mkdirSync('reports', { recursive: true })
writeFileSync('reports/images.tsv', lines.join('\n') + '\n')

const ev = readFileSync('src/data/events.ts', 'utf8')
const pages = [...new Set([...ev.matchAll(/url: '([^']+)'/g)].map(m => m[1]))]
const out = []
for (const page of pages) {
  out.push(`## ${page}`)
  try {
    const html = await (await fetch(page, { headers: UA })).text()
    for (const m of html.matchAll(/<img[^>]+>/g)) {
      const tag = m[0]
      const s = (tag.match(/(?:data-src|src)="([^"]+)"/g) ?? []).join(' ')
      const alt = (tag.match(/alt="([^"]*)"/) ?? [])[1] ?? ''
      out.push(`${s}\talt=${alt}`)
    }
  } catch (e) { out.push('ERR ' + e.message) }
}
writeFileSync('reports/event-images.txt', out.join('\n') + '\n')
console.log(lines.join('\n'))
