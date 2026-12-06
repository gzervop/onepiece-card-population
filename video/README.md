# Daily card video

Makes one short vertical video a day for TikTok and Instagram: a prize card, how many copies were
given out, a fact about it, and the site address. The numbers come from the same data as the site.

- `make-video.mjs` draws each frame in Chromium (Playwright) and joins them with ffmpeg into a
  1080x1920 MP4 of about 20 to 30 seconds, with a voice-over. Each scene lasts as long as its voice line.
- `tts.py` makes the voice-over with Kokoro, an open text-to-speech model that runs on the runner
  (no account or key). Change the voice with the `VOICE` setting (default `af_bella:0.6+af_heart:0.4`, a blend of two upbeat female voices) and the
  pace with `VOICE_SPEED`. `VOICE=off` makes a silent video.
- `pick.mjs` picks the card for a date (a fixed order that rotates between trophies, champion cards,
  alt arts, serial cards...) and writes the on-screen text and the caption. Cards whose events are
  still running are skipped, so a posted count doesn't change the next week.
- Facts are cut to one or two sentences so a video lasts about 15 to 25 seconds. Cards with a story
  the numbers don't tell get a hand-written video in `stories` in `pick.mjs`.
- `intro.mjs` is the one-off intro video that explains what OPGrails is.
- `release.mjs` puts each video in a GitHub release (Releases page, marked pre-release) with the
  caption as the release text and a cover image.

The workflow `.github/workflows/daily-video.yml` runs every day at 05:00 UTC. It can also be started
by hand from the Actions tab, with a start date, a number of days and the intro.

Locally (needs ffmpeg):

    cd video && npm ci && npx playwright install chromium
    pip install kokoro-onnx==0.6.1 soundfile   # and put kokoro-v1.0.onnx + voices-v1.0.bin in video/models/
    node --experimental-strip-types make-video.mjs --date 2026-12-06 --days 7 --intro
    node --experimental-strip-types make-video.mjs --card OP12-071_C   # one card
    node --experimental-strip-types make-video.mjs --card WF25_1st --voices af_heart,am_puck   # compare voices

Videos are written to `video/out/<date>/`, with the voice-over text in `voice-over.txt`.
