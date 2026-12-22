// PSA graded population for the printings listed in src/data/psa-certs.ts.
// Uses PSA's API on developer.collectors.com (PSA Cert API): GET /v1/developer/certificate/{cert}
// with the key in the x-api-key header (PSA_API_TOKEN secret). Each cert lookup returns the
// slab's spec and that spec's population. Writes src/data/psa-pop.json, which the app reads.
//
//   node --experimental-strip-types scripts/psa-pop.mjs            refresh populations
//   node --experimental-strip-types scripts/psa-pop.mjs 123 456    look up cert numbers (to map new cards)
//
// The free plan allows 25 calls a day, so each run makes at most PSA_LIMIT calls (default 20,
// leaving room for manual lookups), oldest first; the rest are picked up on the next run.
//
// Repo variables (optional): PSA_API_BASE (default https://api.collectors.com),
// PSA_AUTH_HEADER (default x-api-key), PSA_LIMIT (default 20).
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const API = (process.env.PSA_API_BASE || 'https://api.collectors.com').replace(/\/$/, '')
const OUT = 'src/data/psa-pop.json'
const token = process.env.PSA_API_TOKEN
const limit = Number(process.env.PSA_LIMIT || 20)
const authHeader = (process.env.PSA_AUTH_HEADER || 'x-api-key').toLowerCase()
const args = process.argv.slice(2).flatMap(a => a.split(/[\s,]+/)).filter(Boolean)
const summary = (s) => { console.log(s); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, s + '\n') }

if (!token) { summary('PSA_API_TOKEN is not set: add it under Settings > Secrets and variables > Actions.'); process.exit(args.length ? 1 : 0) }

let calls = 0
/** One cert lookup with population. Returns null when PSA has no such cert. */
async function lookup(cert) {
  calls++
  const r = await fetch(`${API}/v1/developer/certificate/${encodeURIComponent(cert)}?sections=pop`, {
    headers: { [authHeader]: authHeader === 'authorization' ? `bearer ${token}` : token, accept: 'application/json' },
  })
  const why = async () => (await r.text()).replace(/\s+/g, ' ').slice(0, 200)
  if (r.status === 404) return null
  if (r.status === 401 || r.status === 403) {
    console.warn(`PSA said: ${await why()}`)
    throw Object.assign(new Error(`PSA refused the call (HTTP ${r.status}): check the PSA_API_TOKEN key, and that the app is approved on developer.collectors.com.`), { stop: true })
  }
  if (r.status === 429) throw Object.assign(new Error('PSA daily limit reached (HTTP 429). The rest wait for the next run.'), { stop: true })
  if (!r.ok) throw new Error(`HTTP ${r.status} for cert ${cert}: ${await why()}`)
  return r.json()
}

/** Whole grades (half grades and qualifiers folded into the grade below them), total and spec. */
function popOf(c) {
  const pop = c.populationDetails ?? {}
  const grades = {}
  for (const [k, v] of Object.entries(pop)) {
    const m = k.match(/^grade(\d+)(?:_5|Q)?$/)
    if (m && v) grades[m[1]] = (grades[m[1]] ?? 0) + v
  }
  return { spec: c.specDetails?.id ?? null, description: c.specDetails?.description ?? '', total: pop.sumTotal ?? 0, grades }
}

const { psaCerts } = await import(pathToFileURL('src/data/psa-certs.ts').href)
const { printings } = await import(pathToFileURL('src/data/printings.ts').href)

if (args.length) {
  // Manual lookup: shows each cert's card and population, and the site's printings with that card number.
  summary('| Cert | Spec | PSA description | Graded | PSA 10 | Printings with this card number |\n|---|---|---|---|---|---|')
  for (const cert of args.slice(0, limit)) {
    try {
      const c = await lookup(cert)
      if (!c) { summary(`| ${cert} | – | not found | | | |`); continue }
      const p = popOf(c)
      const num = String(c.specDetails?.itemNumber ?? '').toUpperCase().replace(/^#/, '')
      const same = printings.filter(x => num && x.cardNumber.toUpperCase().endsWith(num)).map(x => `${x.id}${psaCerts[x.id] ? ' (mapped)' : ''}`)
      summary(`| ${cert} | ${p.spec} | ${p.description} | ${p.total} | ${p.grades['10'] ?? 0} | ${same.join(', ') || '–'} |`)
    } catch (e) { summary(`| ${cert} | – | ${e.message} | | | |`); if (e.stop) break }
  }
  process.exit(0)
}

// Refresh: certs checked longest ago first.
const data = JSON.parse(readFileSync(OUT, 'utf8'))
data.certs ??= {}
const wanted = [...new Set(Object.values(psaCerts).flatMap(m => m.certs))]
for (const c of Object.keys(data.certs)) if (!wanted.includes(c)) delete data.certs[c]
const queue = wanted.sort((a, b) => (data.certs[a]?.checked ?? '').localeCompare(data.certs[b]?.checked ?? '')).slice(0, limit)
const today = new Date().toISOString().slice(0, 10)
let done = 0
for (const cert of queue) {
  try {
    const c = await lookup(cert)
    if (!c) { console.warn(`cert ${cert}: not found`); continue }
    data.certs[cert] = { ...popOf(c), checked: today }
    done++
  } catch (e) { console.warn(`cert ${cert}: ${e.message}`); if (e.stop) { summary(e.message); break } }
}
if (done) data.updated = today
writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n')
summary(`PSA population: ${done} of ${wanted.length} certs refreshed, ${calls} API calls.`)
