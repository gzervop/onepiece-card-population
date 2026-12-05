# Daily card video

Makes one short vertical video a day for TikTok and Instagram: a prize card, how many copies were
given out, a fact about it, and the site address. The numbers come from the same data as the site.

- `make-video.mjs` draws each frame in Chromium (Playwright) and joins them with ffmpeg into a
  1080x1920, 13 second MP4 with a silent sound track (add a sound in the app when posting).
- `pick.mjs` picks the card for a date (a fixed order that rotates between trophies, champion cards,
  alt arts, serial cards...) and writes the on-screen text and the caption. Cards whose events are
  still running are skipped, so a posted count doesn't change the next week.
- `intro.mjs` is the one-off intro video that explains what OPGrails is.
- `release.mjs` puts each video in a GitHub release (Releases page, marked pre-release) with the
  caption as the release text and a cover image.

The workflow `.github/workflows/daily-video.yml` runs every day at 05:00 UTC. It can also be started
by hand from the Actions tab, with a start date, a number of days and the intro.

Locally (needs ffmpeg):

    cd video && npm ci && npx playwright install chromium
    node --experimental-strip-types make-video.mjs --date 2026-12-06 --days 7 --intro
    node --experimental-strip-types make-video.mjs --card OP12-071_C   # one card

Videos are written to `video/out/<date>/`.
