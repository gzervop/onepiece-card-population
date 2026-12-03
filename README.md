# One Piece card population

Web app that lists One Piece Card Game prize cards with how many copies were given out and how to get them.

**Population** = players who reach a prize tier × copies each × number of events, read from the official event pages (https://en.onepiece-cardgame.com/events/). It assumes every event fills each tier. Where the official site doesn't publish a count (store events, participation prizes), it shows "Unknown".

## Data model (`src/data`)
- `printings.ts`: each collectible version of a card (id, cardNumber, name, imageUrl, variant, ...).
- `events.ts`: each official event page, with its locations and prize tiers (`playersPerEvent`, items given).
- `src/lib/population.ts`: works out population and "how to get it" lines from the two.

To add a new event, add it to `events.ts` and its prize cards to `printings.ts`.

## Run
```
npm install
npm run dev
```
