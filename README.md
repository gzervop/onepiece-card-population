# OPGrails

One Piece prize card population, live at https://opgrails.com (custom domain setup below).

Web app that lists One Piece Card Game prize cards with how many copies were given out and how to get them.

**Population** = players who reach a prize tier × copies each × number of events, read from the official event pages (https://en.onepiece-cardgame.com/events/). It assumes every event fills each tier. Where the official site doesn't publish a count (store events, participation prizes), it shows "Unknown".

## Data model (`src/data`)
- `printings.ts`: each collectible version of a card (id, cardNumber, name, imageUrl, variant, ...).
- `events.ts`: each official event page, with its locations and prize tiers (`playersPerEvent`, items given).
- `src/lib/population.ts`: works out population and "how to get it" lines from the two.

To add a new event, add it to `events.ts` and its prize cards to `printings.ts`.

## Images
Card images load from the official site. A few older ones are blocked by the official site from showing on other websites; the deploy workflow runs `scripts/mirror-images.mjs` to copy just those into the build (`public/mirror/`, not committed).

## Card pages (SEO and link previews)
Each card has its own address, e.g. `https://opgrails.com/card/op05-119-monkey-d-luffy-trophy-wf23-1st/`. At build time `scripts/card-pages.ts` (a Vite plugin) writes a static HTML page per card with its own title, description, link-preview image and structured data, plus `sitemap.xml` and a `404.html`. The app reads the address and opens that card's panel; opening a card in the app changes the address, and Back closes it. The address comes from `cardSlug` in `src/lib/slugs.ts`: changing it breaks links people have shared.

## Landing pages
`scripts/site-pages.ts` writes static pages with no JavaScript (fast on phones) from the same data: `/browse/`, one page per set (`/set/op05/`), character (`/character/monkey-d-luffy/`) and artist (`/artist/bashikou/`) with at least 2 cards (grouping in `src/lib/hubs.ts`), `/about/`, the guide `/guides/how-rare-are-one-piece-prize-cards/`, and two pages aimed at search: `/one-piece-card-population/` (rarest cards, counts by set, serial print runs, FAQ) and `/one-piece-psa-population/` (PSA graded counts next to copies given out). Every figure on them is worked out from the data at build time. They share `public/pages.css` and are added to the sitemap.

## Link-preview images
`scripts/og-images.ts` draws a 1200x630 preview for each card (art on the right, name and population on the left) into `public/og/` (not committed). The deploy workflow runs it before the build and caches the folder; file names carry a hash of what's drawn, so only new or changed cards are redrawn. Card pages use these when present and fall back to the card image. Fonts are in `scripts/fonts/` (SIL Open Font License).

## Run
```
npm install
npm run dev
```

## Custom domain (opgrails.com)
`public/CNAME` holds the domain. The site deploys through GitHub Actions, so GitHub Pages takes the domain from the repo's Pages settings, not from that file; the file is kept as a record. The Vite base is `./` (relative), so the same build works at `opgrails.com/` and at `gzervop.github.io/onepiece-card-population/`.

## PSA graded population
Cards show how many copies PSA has graded (total, PSA 10 and PSA 9) when the card is mapped to PSA's population report.
- `src/data/psa-specs.ts`: which PSA spec ID(s) each printing is. Filled by hand, because PSA's API can't search by card name.
- `src/data/psa-pop.json`: the counts, written by `scripts/psa-pop.mjs`. Don't edit by hand.
- `.github/workflows/psa-pop.yml`: runs daily with the `PSA_API_TOKEN` repo secret, commits the new counts and redeploys. PSA's new platform allows 25 free calls a day, so each run refreshes at most 20 specs (repo variable `PSA_LIMIT`), oldest first. The base URL and key header are repo variables too (`PSA_API_BASE`, `PSA_AUTH_HEADER`).
- To find spec IDs, run the "PSA population" workflow by hand with PSA cert numbers (from slab photos). Its run summary lists each cert's spec ID and the printings with that card number.
