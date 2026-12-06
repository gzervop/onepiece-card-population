import psaPop from '../data/psa-pop.json'
import { psaSpecs } from '../data/psa-specs.ts'

interface SpecPop { description: string; total: number; grades: Record<string, number>; checked: string }
const DATA = psaPop as { updated: string | null; specs: Record<string, SpecPop> }

export interface PsaPop {
  /** Cards PSA has graded, all grades. */
  total: number
  /** Count per whole grade, '10' to '1'. */
  grades: Record<string, number>
  /** Oldest date among the specs added up. */
  checked: string
  note?: string
}

/** PSA graded population for a printing, or null when it isn't mapped or not fetched yet. */
export function psaFor(printingId: string): PsaPop | null {
  const m = psaSpecs[printingId]
  if (!m) return null
  const rows = m.specs.map(s => DATA.specs[s]).filter(Boolean)
  if (!rows.length) return null
  const grades: Record<string, number> = {}
  for (const r of rows) for (const [g, n] of Object.entries(r.grades)) grades[g] = (grades[g] ?? 0) + n
  return { total: rows.reduce((n, r) => n + r.total, 0), grades, checked: rows.map(r => r.checked).sort()[0], note: m.note }
}
