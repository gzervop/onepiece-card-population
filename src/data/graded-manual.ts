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
  // CS 26-27 Celebration Pack (PSA set total 324)
  'ST10-008_CS26CP': [{ grader: 'PSA', total: 1, g10: 1, g9: 0, checked: '2026-12-06' }],
  'OP12-028_CS26CP': [{ grader: 'PSA', total: 11, g10: 11, g9: 0, checked: '2026-12-06' }],
  'OP05-037_CS26CP': [{ grader: 'PSA', total: 12, g10: 11, g9: 0, checked: '2026-12-06' }],
  'OP06-051_CS26CP': [{ grader: 'PSA', total: 14, g10: 14, g9: 0, checked: '2026-12-06' }],
  'OP12-062_CS26CP': [{ grader: 'PSA', total: 11, g10: 9, g9: 2, checked: '2026-12-06' }],
  'OP12-093_CS26CP': [{ grader: 'PSA', total: 1, g10: 1, g9: 0, checked: '2026-12-06' }],
  'P-101_CS26CP': [{ grader: 'PSA', total: 63, g10: 57, g9: 6, checked: '2026-12-06' }],
  'P-102_CS26CP': [{ grader: 'PSA', total: 59, g10: 53, g9: 4, checked: '2026-12-06' }],
  'P-103_CS26CP': [{ grader: 'PSA', total: 21, g10: 20, g9: 1, checked: '2026-12-06' }],
  'P-104_CS26CP': [{ grader: 'PSA', total: 37, g10: 34, g9: 2, checked: '2026-12-06' }],
  'P-105_CS26CP': [{ grader: 'PSA', total: 15, g10: 9, g9: 6, checked: '2026-12-06' }],
  'P-106_CS26CP': [{ grader: 'PSA', total: 67, g10: 51, g9: 12, checked: '2026-12-06' }],
  'OP08-106_serial': [{ grader: 'PSA', total: 9, g10: 9, g9: 0, checked: '2026-12-06' }],
  'OP09-108_CS26CP': [{ grader: 'PSA', total: 1, g10: 1, g9: 0, checked: '2026-12-06' }],
  'OP12-112_CS26CP': [{ grader: 'PSA', total: 2, g10: 2, g9: 0, checked: '2026-12-06' }],
  // CS 26-27 Event Pack, base and Finalist (PSA set total 852)
  'P-088_CS26EP': [{ grader: 'PSA', total: 58, g10: 48, g9: 9, checked: '2026-12-06' }],
  'P-088_CS26EF': [{ grader: 'PSA', total: 19, g10: 18, g9: 1, checked: '2026-12-06' }],
  'P-090_CS26EP': [{ grader: 'PSA', total: 52, g10: 43, g9: 7, checked: '2026-12-06' }],
  'P-090_CS26EF': [{ grader: 'PSA', total: 20, g10: 19, g9: 1, checked: '2026-12-06' }],
  'P-091_CS26EP': [{ grader: 'PSA', total: 40, g10: 33, g9: 6, checked: '2026-12-06' }],
  'P-091_CS26EF': [{ grader: 'PSA', total: 25, g10: 25, g9: 0, checked: '2026-12-06' }],
  'P-092_CS26EP': [{ grader: 'PSA', total: 18, g10: 14, g9: 3, checked: '2026-12-06' }],
  'P-092_CS26EF': [{ grader: 'PSA', total: 22, g10: 20, g9: 2, checked: '2026-12-06' }],
  'P-097_CS26EP': [{ grader: 'PSA', total: 46, g10: 39, g9: 7, checked: '2026-12-06' }],
  'P-097_CS26EF': [{ grader: 'PSA', total: 16, g10: 15, g9: 1, checked: '2026-12-06' }],
  'P-098_CS26EP': [{ grader: 'PSA', total: 35, g10: 28, g9: 6, checked: '2026-12-06' }],
  'P-098_CS26EF': [{ grader: 'PSA', total: 20, g10: 15, g9: 5, checked: '2026-12-06' }],
  'P-099_CS26EP': [{ grader: 'PSA', total: 383, g10: 330, g9: 50, checked: '2026-12-06' }],
  'P-099_CS26EF': [{ grader: 'PSA', total: 28, g10: 26, g9: 1, checked: '2026-12-06' }],
  'P-100_CS26EP': [{ grader: 'PSA', total: 41, g10: 37, g9: 4, checked: '2026-12-06' }],
  'P-100_CS26EF': [{ grader: 'PSA', total: 29, g10: 26, g9: 3, checked: '2026-12-06' }],
  // CS 26-27 Top Player Pack Vol.1, base only (PSA also lists Finalist and Winner versions, not on the site)
  'OP11-012_CS26TP': [{ grader: 'PSA', total: 11, g10: 10, g9: 1, checked: '2026-12-06' }],
  'OP10-032_CS26TP': [{ grader: 'PSA', total: 5, g10: 5, g9: 0, checked: '2026-12-06' }],
  'OP13-046_CS26TP': [{ grader: 'PSA', total: 9, g10: 7, g9: 2, checked: '2026-12-06' }],
  'EB02-054_CS26TP': [{ grader: 'PSA', total: 24, g10: 22, g9: 2, checked: '2026-12-06' }],
  'OP13-067_CS26TP': [{ grader: 'PSA', total: 9, g10: 9, g9: 0, checked: '2026-12-06' }],
  'OP13-087_CS26TP': [{ grader: 'PSA', total: 5, g10: 4, g9: 1, checked: '2026-12-06' }],
  // Extra Grand Battle 2026 and Flame-Flame Fruit Coliseum
  'OP13-002_egb26': [{ grader: 'PSA', total: 172, g10: 160, g9: 9, checked: '2026-12-06' }],
  'OP15-002_ff': [{ grader: 'PSA', total: 6, g10: 5, g9: 1, checked: '2026-12-06' }],
  'OP13-004_ff': [{ grader: 'PSA', total: 34, g10: 34, g9: 0, checked: '2026-12-06' }],
  // Red Bull Double DON!!, Heroines Battle Vol.2, Yamato serial
  'PRB02-005_rb-fin': [{ grader: 'PSA', total: 8, g10: 8, g9: 0, checked: '2026-12-06' }],
  'PRB02-005_rb': [{ grader: 'PSA', total: 1227, g10: 921, g9: 282, checked: '2026-12-06' }],
  'PRB02-005_rb-win': [{ grader: 'PSA', total: 65, g10: 63, g9: 2, checked: '2026-12-06' }],
  'EB03-006_hb2': [{ grader: 'PSA', total: 3, g10: 2, g9: 1, checked: '2026-12-06' }],
  'EB02-006_serial': [{ grader: 'PSA', total: 569, g10: 368, g9: 191, checked: '2026-12-06' }],
  // Flame-Flame Fruit Coliseum, Treasure Cup, Extra Grand Battle alt arts
  'OP10-022_ff': [{ grader: 'PSA', total: 311, g10: 287, g9: 20, checked: '2026-12-06' }],
  'OP14-031_tc-may26': [{ grader: 'PSA', total: 968, g10: 889, g9: 54, checked: '2026-12-06' }],
  'OP16-032_tc-aug26': [{ grader: 'PSA', total: 135, g10: 111, g9: 23, checked: '2026-12-06' }],
  'OP14-033_egb-store': [{ grader: 'PSA', total: 395, g10: 328, g9: 62, checked: '2026-12-06' }],
  'OP14-033_egb26': [{ grader: 'PSA', total: 20, g10: 18, g9: 2, checked: '2026-12-06' }],
  'OP15-039_ff': [{ grader: 'PSA', total: 21, g10: 19, g9: 2, checked: '2026-12-06' }],
  'OP11-040_egb26': [{ grader: 'PSA', total: 67, g10: 62, g9: 4, checked: '2026-12-06' }],
  'OP10-042_ff': [{ grader: 'PSA', total: 101, g10: 97, g9: 4, checked: '2026-12-06' }],
  // Coliseum, Treasure Cup, Luffy serial, CS 26-27 trophy cards
  'OP14-060_ff': [{ grader: 'PSA', total: 27, g10: 26, g9: 1, checked: '2026-12-06' }],
  'OP15-060_tc-may26': [{ grader: 'PSA', total: 111, g10: 91, g9: 18, checked: '2026-12-06' }],
  'EB04-061_serial': [{ grader: 'PSA', total: 101, g10: 95, g9: 5, checked: '2026-12-06' }],
  'OP14-069_3rd': [{ grader: 'PSA', total: 1, g10: 1, g9: 0, checked: '2026-12-06' }],
  'OP14-069_1st': [{ grader: 'PSA', total: 1, g10: 1, g9: 0, checked: '2026-12-06' }],
  'OP15-092_tc-aug26': [{ grader: 'PSA', total: 522, g10: 498, g9: 15, checked: '2026-12-06' }],
  'OP13-108_tc-may26': [{ grader: 'PSA', total: 203, g10: 171, g9: 30, checked: '2026-12-06' }],
  'OP15-113_tc-aug26': [{ grader: 'PSA', total: 180, g10: 164, g9: 13, checked: '2026-12-06' }],
  'OP13-118_tc-mar26': [{ grader: 'PSA', total: 69, g10: 65, g9: 4, checked: '2026-12-06' }],
  'OP13-119_stc26': [{ grader: 'PSA', total: 323, g10: 300, g9: 21, checked: '2026-12-06' }],
  'OP13-119_tc-mar26': [{ grader: 'PSA', total: 169, g10: 155, g9: 14, checked: '2026-12-06' }],
  'OP14-120_rs1': [{ grader: 'PSA', total: 320, g10: 290, g9: 29, checked: '2026-12-06' }],
  'TROPHY_ff-na': [{ grader: 'PSA', total: 1, g10: 1, g9: 0, checked: '2026-12-06' }],
  // Regionals 26-27 Vol.1 Champion and Finalist sets (PSA 'Regionals Pack 2026 Season 1'; its plain versions aren't on the site)
  'ST12-003_C': [{ grader: 'PSA', total: 20, g10: 18, g9: 2, checked: '2026-12-06' }],
  'ST12-003_F': [{ grader: 'PSA', total: 299, g10: 229, g9: 68, checked: '2026-12-06' }],
  'OP12-071_C': [{ grader: 'PSA', total: 19, g10: 18, g9: 1, checked: '2026-12-06' }],
  'OP12-071_F': [{ grader: 'PSA', total: 250, g10: 198, g9: 51, checked: '2026-12-06' }],
  'OP12-089_C': [{ grader: 'PSA', total: 21, g10: 20, g9: 0, checked: '2026-12-06' }],
  'OP12-089_F': [{ grader: 'PSA', total: 182, g10: 160, g9: 21, checked: '2026-12-06' }],
  'OP07-113_C1': [{ grader: 'PSA', total: 24, g10: 19, g9: 5, checked: '2026-12-06' }],
  'OP07-113_F1': [{ grader: 'PSA', total: 574, g10: 471, g9: 82, checked: '2026-12-06' }],
  // Regionals 26-27 Vol.2 Champion and Finalist sets (PSA 'Regionals Pack 2026 Season 2')
  'OP07-015_C': [{ grader: 'PSA', total: 3, g10: 1, g9: 2, checked: '2026-12-06' }],
  'OP07-015_F': [{ grader: 'PSA', total: 4, g10: 2, g9: 2, checked: '2026-12-06' }],
  'OP14-026_C': [{ grader: 'PSA', total: 2, g10: 2, g9: 0, checked: '2026-12-06' }],
  'OP14-026_F': [{ grader: 'PSA', total: 3, g10: 2, g9: 1, checked: '2026-12-06' }],
  'OP08-047_C': [{ grader: 'PSA', total: 3, g10: 2, g9: 1, checked: '2026-12-06' }],
  'OP08-047_F': [{ grader: 'PSA', total: 2, g10: 2, g9: 0, checked: '2026-12-06' }],
  'OP14-107_C': [{ grader: 'PSA', total: 3, g10: 3, g9: 0, checked: '2026-12-06' }],
  'OP14-107_F': [{ grader: 'PSA', total: 2, g10: 2, g9: 0, checked: '2026-12-06' }],
  'OP09-002_tc25': [{ grader: 'PSA', total: 30, g10: 30, g9: 0, checked: '2026-12-06' }],
  'ST18-003_tc25': [{ grader: 'PSA', total: 317, g10: 286, g9: 27, checked: '2026-12-06' }],
  'OP11-004_tc25': [{ grader: 'PSA', total: 315, g10: 276, g9: 34, checked: '2026-12-06' }],
  'OP09-050_rs1-25': [{ grader: 'PSA', total: 1530, g10: 1166, g9: 335, checked: '2026-12-06' }],
  'OP09-076_rs1-25': [{ grader: 'PSA', total: 2, g10: 2, g9: 0, checked: '2026-12-06' }],
  'OP07-119_serial': [{ grader: 'PSA', total: 419, g10: 230, g9: 180, checked: '2026-12-06' }],
  'OP11-119_tc25': [{ grader: 'PSA', total: 82, g10: 73, g9: 9, checked: '2026-12-06' }],
  'OP13-120_stc25': [{ grader: 'PSA', total: 878, g10: 760, g9: 81, checked: '2026-12-06' }],
  'OP08-084_tc25': [{ grader: 'PSA', total: 56, g10: 50, g9: 5, checked: '2026-12-06' }],
  'OP05-076_pl25': [{ grader: 'PSA', total: 99, g10: 92, g9: 3, checked: '2026-12-06' }],
  'OP09-065_rs1-25': [{ grader: 'PSA', total: 180, g10: 159, g9: 20, checked: '2026-12-06' }],
  'OP08-067_stc25': [{ grader: 'PSA', total: 299, g10: 228, g9: 63, checked: '2026-12-06' }],
  'OP08-067_tc25': [{ grader: 'PSA', total: 65, g10: 57, g9: 8, checked: '2026-12-06' }],
  'OP09-069_tc25': [{ grader: 'PSA', total: 41, g10: 29, g9: 11, checked: '2026-12-06' }],
  'EB01-048_tc25': [{ grader: 'PSA', total: 304, g10: 208, g9: 93, checked: '2026-12-06' }],
  'OP12-031_stc25': [{ grader: 'PSA', total: 302, g10: 231, g9: 70, checked: '2026-12-06' }],
  'OP12-031_tc-nov25': [{ grader: 'PSA', total: 129, g10: 118, g9: 10, checked: '2026-12-06' }],
  'OP09-013_rs2-25': [{ grader: 'PSA', total: 672, g10: 594, g9: 69, checked: '2026-12-06' }],
  'OP12-015_tc-nov25': [{ grader: 'PSA', total: 555, g10: 493, g9: 57, checked: '2026-12-06' }],
  // 2024 events
  'EB01-006_tc24': [{ grader: 'PSA', total: 352, g10: 326, g9: 21, checked: '2026-12-06' }],
  'ST10-006_rg24': [{ grader: 'PSA', total: 114, g10: 106, g9: 8, checked: '2026-12-06' }],
  'ST12-008_tc24': [{ grader: 'PSA', total: 349, g10: 318, g9: 21, checked: '2026-12-06' }],
  'ST10-010_rg24': [{ grader: 'PSA', total: 326, g10: 283, g9: 40, checked: '2026-12-06' }],
  'ST07-010_tc24': [{ grader: 'PSA', total: 53, g10: 50, g9: 3, checked: '2026-12-06' }],
  'EB01-012_tc24': [{ grader: 'PSA', total: 63, g10: 49, g9: 10, checked: '2026-12-06' }],
  'ST06-012_tc24': [{ grader: 'PSA', total: 246, g10: 225, g9: 12, checked: '2026-12-06' }],
  'ST10-013_rg24': [{ grader: 'PSA', total: 589, g10: 515, g9: 69, checked: '2026-12-06' }],
  'OP06-069_tc24': [{ grader: 'PSA', total: 41, g10: 40, g9: 1, checked: '2026-12-06' }],
  'OP01-070_tc24': [{ grader: 'PSA', total: 88, g10: 82, g9: 2, checked: '2026-12-06' }],
  'OP05-086_rg24': [{ grader: 'PSA', total: 153, g10: 143, g9: 5, checked: '2026-12-06' }],
  'OP05-091_rg24': [{ grader: 'PSA', total: 67, g10: 58, g9: 7, checked: '2026-12-06' }],
  'OP06-093_tc24': [{ grader: 'PSA', total: 84, g10: 68, g9: 12, checked: '2026-12-06' }],
  'OP01-094_tc24': [{ grader: 'PSA', total: 104, g10: 99, g9: 2, checked: '2026-12-06' }],
  'OP03-116_rg24': [{ grader: 'PSA', total: 437, g10: 402, g9: 27, checked: '2026-12-06' }],
  'OP01-121_tc24': [{ grader: 'PSA', total: 251, g10: 227, g9: 21, checked: '2026-12-06' }],
  'OP03-123_rg24': [{ grader: 'PSA', total: 191, g10: 172, g9: 14, checked: '2026-12-06' }],
  // 2023 events
  'P-001_sc23': [{ grader: 'PSA', total: 572, g10: 462, g9: 80, checked: '2026-12-06' }],
  'ST01-001_serial': [{ grader: 'PSA', total: 267, g10: 217, g9: 41, checked: '2026-12-06' }],
}
