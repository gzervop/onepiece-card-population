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
}
