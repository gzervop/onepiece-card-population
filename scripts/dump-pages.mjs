// Saves the plain text of every event page in src/data/events.ts to reports/pages/.
// Run in GitHub Actions (the official site is reachable there).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const ev = readFileSync('src/data/events.ts', 'utf8')
const extra = (process.env.EXTRA_PAGES ?? '').split(/\s+/).filter(Boolean)
const pages = [...new Set([...[...ev.matchAll(/url: '([^']+)'/g)].map(m => m[1]), ...extra])]
mkdirSync('reports/pages', { recursive: true })
for (const page of pages) {
  const html = await (await fetch(page, { headers: { 'user-agent': 'Mozilla/5.0 (event page reader)' } })).text()
  const text = html
    .replace(/<img[^>]*?src="([^"]+)"[^>]*>/gi, (m, src) => `\n[img ${src}${(m.match(/alt="([^"]*)"/) ?? [])[1] ? ' alt=' + m.match(/alt="([^"]*)"/)[1] : ''}]\n`)
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '')
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, '$2 [$1]')
    .replace(/<br\s*\/?>|<\/(p|div|li|tr|h\d|dt|dd|td|th)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
    .split('\n').map(s => s.trim()).filter(Boolean).join('\n')
  const name = page.replace(/^https:\/\/en\.onepiece-cardgame\.com\/events\//, '').replace(/[\/.]+/g, '_')
  writeFileSync(`reports/pages/${name}.txt`, text + '\n')
}
