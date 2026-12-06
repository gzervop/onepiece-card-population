// Graded population entered by hand, for cards the PSA API doesn't cover yet.
// Keyed by printing id (see printings.ts). Data from the PSA API (psa-pop.json) wins
// over an entry here for the same grader.
//
// Example:
//   'OP15-119_rs2': [{ grader: 'PSA', total: 84, g10: 40, g9: 32, checked: '2026-12-06' }],
export interface ManualGraded {
  grader: 'PSA' | 'BGS' | 'CGC'
  /** All copies graded by this grader. */
  total: number
  /** Copies at the top grade (PSA 10, BGS 10 / Black Label counted in, CGC 10). */
  g10: number
  /** Copies at 9 (BGS 9.5 counted here). */
  g9?: number
  /** ISO date the numbers were read. */
  checked: string
}

export const gradedManual: Record<string, ManualGraded[]> = {
  'OP12-020_serial': [{ grader: 'PSA', total: 156, g10: 149, checked: '2026-12-06' }],
  'P-001_spr22': [{ grader: 'PSA', total: 802, g10: 667, g9: 84, checked: '2026-12-06' }],
}
