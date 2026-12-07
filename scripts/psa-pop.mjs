// PSA graded population for the printings mapped in src/data/psa-specs.ts.
// Uses PSA's public API (https://www.psacard.com/publicapi/documentation) with the
// PSA_API_TOKEN secret. Writes src/data/psa-pop.json, which the app reads.
//
//   node --experimental-strip-types scripts/psa-pop.mjs            refresh populations
//   node --experimental-strip-types scripts/psa-pop.mjs 123 456    look up cert numbers (to find spec IDs)
//   node --experimental-strip-types scripts/psa-pop.mjs spec:789   check a spec ID (PSA's description and total)
//
// PSA's new platform (developer.collectors.com) allows 25 free calls a day, so each run
// calls at most PSA_LIMIT specs (default 20, leaving room for cert lookups), oldest first;
// the rest are picked up on the next run.
//
// Settings (repo variables, so the API can move without code changes):
//   PSA_API_BASE     base URL (default: the old public API)
//   PSA_AUTH_HEADER  header that carries the key (default: authorization, sent as "bearer <key>")
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const API = (process.env.PSA_API_BASE || 'https://api.psacard.com/publicapi').replace(/\/$/, '')
const OUT = 'src/data/psa-pop.json'
const token = process.env.PSA_API_TOKEN
const limit = Number(process.env.PSA_LIMIT || 20)
const authHeader = (process.env.PSA_AUTH_HEADER || 'authorization').toLowerCase()
const certs = process.argv.slice(2).flatMap(a => a.split(/[\s,]+/)).filter(Boolean)
const summary = (s) => { console.log(s); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, s + '\n') }

if (!token) { summary('PSA_API_TOKEN is not set: add it under Settings > Secrets and variables > Actions.'); process.exit(certs.length ? 1 : 0) }

let calls = 0
async function get(path) {
  calls++
  const r = await fetch(API + path, { headers: { [authHeader]: authHeader === 'authorization' ? `bearer ${token}` : token, accept: 'application/json' } })
  const why = async () => (await r.text()).replace(/\s+/g, ' ').slice(0, 200)
  if (r.status === 401 || r.status === 403) { console.warn(`PSA said: ${await why()}`) }
  if (r.status === 401 || r.status === 403) throw Object.assign(new Error(`PSA refused the call (HTTP ${r.status}): the token may have expired, or the account is not approved for API access yet.`), { stop: true })
  if (r.status === 429) throw Object.assign(new Error('PSA daily limit reached (HTTP 429). The rest wait for the next run.'), { stop: true })
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${path}: ${await why()}`)
  return r.json()
}

const { psaSpecs } = await import(pathToFileURL('src/data/psa-specs.ts').href)
const { printings } = await import(pathToFileURL('src/data/printings.ts').href)

if (certs.length) {
  // Cert lookup: print spec IDs to copy into psa-specs.ts.
  summary('| Cert | Spec ID | PSA description | Grade | Printings with this card number |\n|---|---|---|---|---|')
  for (const c of certs.slice(0, limit)) {
    try {
      if (/^spec:\d+$/i.test(c)) {
        const r = await get(`/pop/GetPSASpecPopulation/${c.slice(5)}`)
        summary(`| – | ${r.SpecID ?? c.slice(5)} | ${r.Description ?? 'not found'} | ${r.PSAPop?.Total ?? 0} graded | |`)
        continue
      }
      const { PSACert: p } = await get(`/cert/GetByCertNumber/${encodeURIComponent(c)}`)
      if (!p) { summary(`| ${c} | – | not found | | |`); continue }
      const num = String(p.CardNumber ?? '').toUpperCase()
      const same = printings.filter(x => num && x.cardNumber.toUpperCase().endsWith(num.replace(/^#/, ''))).map(x => `${x.id}${psaSpecs[x.id] ? ' (mapped)' : ''}`)
      summary(`| ${c} | ${p.SpecID} | ${[p.Year, p.Brand, p.CardNumber, p.Subject, p.Variety].filter(Boolean).join(' ')} | ${p.CardGrade ?? ''} | ${same.join(', ') || '–'} |`)
    } catch (e) { summary(`| ${c} | – | ${e.message} | | |`); if (e.stop) break }
  }
  process.exit(0)
}

// Refresh: oldest checked specs first.
const data = JSON.parse(readFileSync(OUT, 'utf8'))
const wanted = [...new Set(Object.values(psaSpecs).flatMap(m => m.specs))]
for (const id of Object.keys(data.specs)) if (!wanted.includes(Number(id))) delete data.specs[id]
const queue = wanted.sort((a, b) => (data.specs[a]?.checked ?? '').localeCompare(data.specs[b]?.checked ?? '')).slice(0, limit)
const today = new Date().toISOString().slice(0, 10)
let done = 0
for (const id of queue) {
  try {
    const r = await get(`/pop/GetPSASpecPopulation/${id}`)
    const pop = r.PSAPop ?? {}
    // Whole grades (half grades and qualifiers folded into the grade below them).
    const grades = {}
    for (const [k, v] of Object.entries(pop)) {
      const m = k.match(/^Grade(\d+)/)
      if (m && v) grades[m[1]] = (grades[m[1]] ?? 0) + v
    }
    data.specs[id] = { description: r.Description ?? '', total: pop.Total ?? 0, grades, checked: today }
    done++
  } catch (e) { console.warn(`spec ${id}: ${e.message}`); if (e.stop) { summary(e.message); break } }
}
if (done) data.updated = today
writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n')
summary(`PSA population: ${done} of ${wanted.length} specs refreshed, ${calls} API calls.`)
