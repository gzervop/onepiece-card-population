// Which PSA "spec" (PSA's id for one card variant in its population report) each printing is.
// PSA's API can't search by card name, so this list is filled by hand, once per card.
//
// How to find a spec ID:
//  - From a cert number: any PSA slab of the card (eBay photos show the number on the label).
//    Run the "PSA population" workflow with the cert numbers; its summary lists each cert's
//    spec ID, PSA's card description and the printings here with the same card number.
//  - From PSA's own site (signed in): the spec ID is the number at the end of the card's
//    pop report or auction prices address.
//
// A printing can have more than one spec when PSA lists the same card twice
// (graders name variants inconsistently). Their counts are added together.
// Printings left out show no PSA line on the site.
export const psaSpecs: Record<string, { specs: number[]; note?: string }> = {
}
