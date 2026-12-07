import psaPop from '../data/psa-pop.json'
import { psaCerts } from '../data/psa-certs.ts'
import { gradedManual } from '../data/graded-manual.ts'

interface CertPop { spec: number | null; description: string; total: number; grades: Record<string, number>; checked: string }
const DATA = psaPop as { updated: string | null; certs: Record<string, CertPop> }

export interface GradedPop {
  grader: 'PSA' | 'BGS' | 'CGC'
  /** Cards graded, all grades. */
  total: number
  /** Count per whole grade, '10' to '1' (only 10 and 9 for hand-entered numbers). */
  grades: Record<string, number>
  /** Oldest date among the numbers added up. */
  checked: string
  /** True when entered by hand rather than read from the PSA API. */
  manual: boolean
  note?: string
}

function psaFromApi(printingId: string): GradedPop | null {
  const m = psaCerts[printingId]
  if (!m) return null
  // One row per PSA spec: two certs of the same card would otherwise count it twice.
  const bySpec = new Map<string, CertPop>()
  for (const c of m.certs) { const r = DATA.certs[c]; if (r) bySpec.set(String(r.spec ?? c), r) }
  const rows = [...bySpec.values()]
  if (!rows.length) return null
  const grades: Record<string, number> = {}
  for (const r of rows) for (const [g, n] of Object.entries(r.grades)) grades[g] = (grades[g] ?? 0) + n
  return { grader: 'PSA', total: rows.reduce((n, r) => n + r.total, 0), grades, checked: rows.map(r => r.checked).sort()[0], manual: false, note: m.note }
}

/** Graded population for a printing, one entry per grader (PSA first); empty when none is known. */
export function gradedFor(printingId: string): GradedPop[] {
  const api = psaFromApi(printingId)
  const out: GradedPop[] = api ? [api] : []
  for (const g of gradedManual[printingId] ?? []) {
    if (out.some(o => o.grader === g.grader)) continue
    const grades: Record<string, number> = { '10': g.g10 }
    if (g.g9 !== undefined) grades['9'] = g.g9
    out.push({ grader: g.grader, total: g.total, grades, checked: g.checked, manual: true })
  }
  const order = { PSA: 0, BGS: 1, CGC: 2 }
  return out.sort((a, b) => order[a.grader] - order[b.grader])
}
