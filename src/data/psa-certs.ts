// PSA cert numbers to read each printing's PSA population from.
// PSA's API (developer.collectors.com) only looks up by cert number: each lookup returns
// that slab's card ("spec") and the population for that card. So one cert of each card is
// enough; the slab itself doesn't matter. Find one on any PSA slab photo (eBay listings show
// the number on the label), then check it with a manual run of the "PSA population" workflow.
//
// List more than one cert only when PSA lists the same card twice (two specs); their counts
// are added together. Printings left out show no PSA API line (hand-entered numbers in
// graded-manual.ts still show).
export const psaCerts: Record<string, { certs: string[]; note?: string }> = {
  'OP01-120_serial': { certs: ['120457501'], note: '2023 ONE PIECE PROMOS 120 SHANKS OFFICIAL EVENT SERIALIZED TOP PRIZE' },
  'ST01-001_serial': { certs: ['130359199'], note: '2023 PROMOS 001 LUFFY OFFICIAL EVENT SERIALIZED TOP PRIZE' },
  'ST01-013_tc23': { certs: ['165484339'], note: '2023 PROMOS 013 ZORO TREASURE CUP 2023-TOP 8' },
  'OP03-114_rg24': { certs: ['169217260'], note: '2024 PROMOS 114 CHARLOTTE LINLIN OFFICIAL EVENT TOP PRIZE' },
  'OP05-091_rg24': { certs: ['108851832'], note: '2024 PROMOS 091 REBECCA CHAMPIONSHIP 2024-TOP PRIZE' },
  'OP07-119_serial': { certs: ['172070555'], note: '2025 PROMOS 119 ACE OFFICIAL EVENT SERIALIZED TOP PRIZE' },
  'OP09-065_rs1-25': { certs: ['133971185'], note: '2025 PROMOS 065 SANJI CHAMPIONSHIP 25-26-TOP 8' },
  'OP09-004_rs2-25': { certs: ['147536260'], note: '2025 PROMOS 004 SHANKS OFFICIAL EVENT TOP PRIZE' },
  'OP11-119_tc25': { certs: ['141787952'], note: '2025 PROMOS 119 KOBY TREASURE CUP-TOP 8' },
  'OP12-020_serial': { certs: ['179737163'], note: '2025 PROMOS 020 ZORO OFFICIAL EVENT SERIALIZED TOP PRIZE' },
  'OP10-005_tc-nov25': { certs: ['178008607'], note: '2025 PROMOS 005 SANJI TREASURE CUP-TOP 8' },
  'OP13-118_tc-mar26': { certs: ['162066714'], note: '2026 PROMOS 118 LUFFY TREASURE CUP-TOP 8' },
  'OP14-119_rs1': { certs: ['168061584'], note: '2026 PROMOS 119 MIHAWK OFFICIAL EVENT TOP PRIZE' },
  'OP15-060_tc-may26': { certs: ['168061591'], note: '2026 PROMOS 060 ENEL TREASURE CUP-TOP 8' },
  'OP14-033_egb26': { certs: ['173660769'], note: '2026 PROMOS 033 PERONA EXTRA GRAND BATTLE-TOP PRIZE' },
  'OP16-032_tc-aug26': { certs: ['180514347'], note: '2026 PROMOS 032 BOA HANCOCK TREASURE CUP-TOP 8' },
  'OP15-119_rs2': { certs: ['179988784'], note: '2026 PROMOS 119 LUFFY OFFICIAL EVENT TOP PRIZE' },
}
