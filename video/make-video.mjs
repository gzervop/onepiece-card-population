// Makes the daily OPGrails video: a 1080x1920, 13 second MP4 with one card, a fact about it
// and the site address, plus the caption to post with it and a cover image.
//
//   node --experimental-strip-types make-video.mjs                     today's video
//   node --experimental-strip-types make-video.mjs --date 2026-12-06 --days 7
//   node --experimental-strip-types make-video.mjs --card OP12-071_C   one card, any day
//
// Each video goes to out/<date>/ (video.mp4, cover.jpg, caption.txt, info.json).
// The page is drawn in Chromium (Playwright), one screenshot per frame, and ffmpeg joins the frames.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { spawn } from 'node:child_process'
import { chromium } from 'playwright'
import { pickCard, videoText, pool, introText } from './pick.mjs'
import { introPage, INTRO_SECONDS } from './intro.mjs'
import { FONTS, WHEEL, esc, W, H } from './shared.mjs'

const here = import.meta.dirname
const FPS = 30
const SECONDS = 13

const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(a => { const [k, ...v] = a.trim().split(' '); return [k, v.join(' ') || true] }))
const first = args.date ?? new Date().toISOString().slice(0, 10)
const count = Number(args.days ?? 1)
const outRoot = resolve(args.out ?? join(here, 'out'))

/** The card picture as a data URL: a file in public/ (owner/...) or the official image. */
async function cardImage(url) {
  if (!/^https?:/.test(url)) {
    const file = resolve(here, '..', 'public', url.replace(/^\.?\//, ''))
    return `data:image/${url.split('.').pop()};base64,${readFileSync(file).toString('base64')}`
  }
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (OPGrails video maker)' } })
  if (!r.ok) throw new Error(`image ${r.status}: ${url}`)
  const type = r.headers.get('content-type') ?? 'image/png'
  return `data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`
}


function page(t, img) {
  const factSize = t.fact.length > 220 ? 44 : t.fact.length > 150 ? 50 : 56
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#0b1724;color:#efe6d2;font-family:Inter,sans-serif}
.bg{position:absolute;inset:-80px;background:url(${img}) center/cover;filter:blur(60px) saturate(1.3) brightness(.45)}
.shade{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 38%,rgba(13,42,74,.15),rgba(11,23,36,.92) 75%)}
.rays{position:absolute;left:50%;top:640px;width:1800px;height:1800px;margin:-900px 0 0 -900px;opacity:.16;
  background:repeating-conic-gradient(from 0deg,#e8b43c 0 4deg,transparent 4deg 15deg);-webkit-mask:radial-gradient(circle,#000 10%,transparent 62%)}
.brand{position:absolute;top:150px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:18px}
.brand svg{width:74px;height:74px}
.word{font:400 72px/1 Pirata,serif;color:#f5eedc;letter-spacing:1px}.word b{font:400 68px/1 Anton,sans-serif;color:#e8b43c;font-weight:400;margin-right:4px}
.hook{position:absolute;left:60px;right:60px;top:520px;text-align:center;text-transform:uppercase}
.hook .t,.hook .b{font:800 70px/1.1 Inter,sans-serif;letter-spacing:2px}
.hook .big{font:400 330px/1 Anton,sans-serif;color:#e8b43c;text-shadow:0 10px 50px rgba(232,180,60,.45);margin:18px 0 8px}
.cardwrap{position:absolute;left:50%;top:0;width:0;height:0}
.card{position:absolute;transform:translate(-50%,0)}
.card img{display:block;border-radius:26px;box-shadow:0 0 0 4px rgba(232,180,60,.85),0 30px 90px rgba(0,0,0,.65),0 0 140px rgba(232,180,60,.35)}
.shine{position:absolute;inset:0;border-radius:26px;overflow:hidden;pointer-events:none}
.shine i{position:absolute;top:-20%;left:-60%;width:40%;height:140%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:rotate(18deg)}
.info{position:absolute;left:60px;right:60px;top:1225px;display:flex;flex-direction:column;align-items:center;gap:22px}
.label{text-align:center}
.name{font:400 ${t.name.length > 34 ? 52 : t.name.length > 20 ? 62 : 76}px/1.08 Anton,sans-serif;letter-spacing:1px}
.sub{font:600 38px/1.3 Inter,sans-serif;color:#a9b4c2;margin-top:10px}
.pop{display:flex;justify-content:center;align-items:baseline;gap:22px}
.pop .num{font:400 150px/1 Anton,sans-serif;color:#e8b43c}
.pop .unit{font:800 40px/1.15 Inter,sans-serif;text-transform:uppercase;text-align:left}
.fact{position:absolute;left:70px;right:70px;top:960px;padding:46px 50px;border-radius:32px;background:rgba(11,23,36,.82);border:3px solid rgba(232,180,60,.6)}
.fact h3{font:400 54px/1 Pirata,serif;color:#e8b43c;margin-bottom:18px}
.fact p{font:600 ${factSize}px/1.32 Inter,sans-serif}
.fact small{display:block;margin-top:20px;font:600 28px/1.3 Inter,sans-serif;color:#a9b4c2}
.cta{position:absolute;left:60px;right:60px;top:1010px;text-align:center}
.cta .q{font:800 58px/1.2 Inter,sans-serif}
.cta .site{font:400 132px/1 Anton,sans-serif;color:#e8b43c;margin:26px 0 18px;letter-spacing:1px}
.cta .bio{display:inline-block;font:800 50px/1 Inter,sans-serif;text-transform:uppercase;background:#e8b43c;color:#0b1724;padding:24px 44px;border-radius:60px}
.cta .url{font:600 30px/1.3 Inter,sans-serif;color:#a9b4c2;margin-top:34px;word-break:break-all}
</style></head><body>
<div class="bg"></div><div class="shade"></div><div class="rays" id="rays"></div>
<div class="brand" id="brand">${WHEEL}<div class="word"><b>OP</b>Grails</div></div>
<div class="hook" id="hook"><div class="t">${esc(t.hook.top)}</div><div class="big">${esc(t.hook.big)}</div><div class="b">${esc(t.hook.bottom)}</div></div>
<div class="cardwrap"><div class="card" id="card"><img id="img" src="${img}"><div class="shine"><i id="shine"></i></div></div></div>
<div class="info"><div class="label" id="label"><div class="name">${esc(t.name)}</div><div class="sub">${esc(t.cardNumber)} · ${esc(t.variant)}</div></div>
<div class="pop" id="pop"><div class="num" id="num">0</div><div class="unit">${t.printRun ? 'given out<br>so far' : t.atLeast ? 'copies or<br>more' : t.population === 1 ? 'copy<br>given out' : 'copies<br>given out'}</div></div></div>
<div class="fact" id="fact"><h3>Did you know?</h3><p>${esc(t.fact)}</p><small>Source: ${esc(t.factSource)}</small></div>
<div class="cta" id="cta"><div class="q">How rare are your cards?</div><div class="site">OPGRAILS.COM</div><div class="bio">Link in bio</div><div class="url">${esc(t.short)}</div></div>
<script>
window.setup = () => {
const D = 13
const POP = ${t.population ?? 0}
const ms = s => s * 1000
const anims = []
// One animation per element over the whole video; keys are [second, style, easing to the next key].
const track = (id, keys) => anims.push(document.getElementById(id).animate(
  keys.map(([t, k, e]) => ({ ...k, offset: t / D, easing: e ?? 'cubic-bezier(.2,.8,.2,1)' })),
  { duration: D * 1000, fill: 'both' }))
// Card size: fit the picture in a 640 x 900 box (uncut sheets and jumbo cards are wider).
const img = document.getElementById('img')
const fit = Math.min(640 / img.naturalWidth, 900 / img.naturalHeight)
img.style.width = img.naturalWidth * fit + 'px'; img.style.height = img.naturalHeight * fit + 'px'
const ch = img.naturalHeight * fit
const pos = (y, s, r = 0) => ({ transform: 'translate(-50%,' + y + 'px) scale(' + s + ') rotate(' + r + 'deg)' })
const mid = 300 + (900 - ch) / 2, up = 270, small = Math.min(.68, 640 / ch)
const show = { opacity: 1, transform: 'none' }, low = y => ({ opacity: 0, transform: 'translateY(' + y + 'px)' }), off = { opacity: 0 }, on = { opacity: 1 }

track('rays', [[0, { opacity: 0, transform: 'rotate(0deg)' }, 'linear'], [2.4, { opacity: 0, transform: 'rotate(7deg)' }, 'linear'], [3.2, { opacity: .16, transform: 'rotate(10deg)' }, 'linear'], [13, { opacity: .16, transform: 'rotate(45deg)' }]])
track('brand', [[0, low(-30)], [0.1, low(-30)], [0.7, show], [6.5, show], [6.8, off], [10.4, off], [10.8, on], [13, on]])
// 0 to 2.9s: the hook.
track('hook', [[0, { opacity: 0, transform: 'scale(.6)' }], [0.15, { opacity: 0, transform: 'scale(.6)' }], [0.65, { opacity: 1, transform: 'scale(1.06)' }], [0.85, { opacity: 1, transform: 'scale(1)' }],
  [2.5, { opacity: 1, transform: 'scale(1)' }, 'ease-in'], [2.95, { opacity: 0, transform: 'scale(1.25) translateY(-120px)' }], [13, { opacity: 0, transform: 'scale(1.25) translateY(-120px)' }]])
// 2.7 to 6.6s: the card, its name and the count. 6.6 to 10.4s: the card moves up for the fact.
track('card', [[0, pos(1920, .7, 8)], [2.7, pos(1920, .7, 8)], [3.3, pos(mid - 30, 1.03, -2)], [3.6, pos(mid, 1, 0), 'ease-in-out'], [6.6, pos(mid - 12, 1.035, 0), 'ease-in-out'], [7.2, pos(up, small, 0)], [13, pos(up, small, 0)]])
track('shine', [[0, { left: '-60%' }], [3.7, { left: '-60%' }, 'ease-in-out'], [4.6, { left: '130%' }], [10.5, { left: '-60%' }, 'ease-in-out'], [11.4, { left: '130%' }], [13, { left: '130%' }]])
track('label', [[0, low(40)], [3.3, low(40)], [3.8, show], [6.5, show], [6.8, off], [13, off]])
track('pop', [[0, low(40)], [3.7, low(40)], [4.2, show], [6.5, show], [6.8, off], [13, off]])
track('fact', [[0, low(60)], [6.9, low(60)], [7.4, show], [10.2, show], [10.5, off], [13, off]])
// 10.4 to 13s: where to see it.
track('cta', [[0, low(50)], [10.5, low(50)], [11, show], [13, show]])
anims.forEach(a => a.pause())
const ease = x => 1 - Math.pow(1 - x, 3)
window.seek = t => {
  anims.forEach(a => { a.currentTime = ms(t) })
  const p = Math.min(1, Math.max(0, (t - 3.8) / 1.4))
  document.getElementById('num').textContent = Math.round(ease(p) * POP).toLocaleString('en-US')
}
window.seek(0)
}
</script></body></html>`
}

/** Plays the page's seek(t) frame by frame into an MP4, and saves a cover image at coverAt seconds. */
async function film(tab, seconds, dir, coverAt) {
  await tab.evaluate(() => document.fonts.ready)
  await tab.evaluate(() => window.setup())
  mkdirSync(dir, { recursive: true })
  // Frames go straight into ffmpeg; a silent sound track is added because some apps reject videos without one.
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-shortest', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
    '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', join(dir, 'video.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] })
  const done = new Promise((ok, fail) => ff.on('close', c => (c ? fail(new Error('ffmpeg ' + c)) : ok())))
  for (let f = 0; f < FPS * seconds; f++) {
    await tab.evaluate(s => window.seek(s), f / FPS)
    const shot = await tab.screenshot({ type: 'jpeg', quality: 92 })
    if (!ff.stdin.write(shot)) await new Promise(r => ff.stdin.once('drain', r))
  }
  ff.stdin.end()
  await done
  await tab.evaluate(s => window.seek(s), coverAt)
  await tab.screenshot({ type: 'jpeg', quality: 90, path: join(dir, 'cover.jpg') })
}

async function render(browser, date, card, dir) {
  const t = videoText(card)
  // --placeholder: when the official image can't be downloaded (testing offline), use one from the site.
  const img = await cardImage(t.imageUrl).catch(e => { if (args.placeholder) return cardImage('owner/csw1-01.webp'); throw e })
  const tab = await browser.newPage({ viewport: { width: W, height: H } })
  await tab.setContent(page(t, img), { waitUntil: 'load' })
  await film(tab, SECONDS, dir, 5.5)
  await tab.close()
  writeFileSync(join(dir, 'caption.txt'), t.caption + '\n')
  const { imageUrl, caption, ...info } = t
  writeFileSync(join(dir, 'info.json'), JSON.stringify({ date, ...info }, null, 2) + '\n')
  return t
}

async function renderIntro(browser, dir) {
  const t = await introText()
  const imgs = []
  for (const url of t.images) { try { imgs.push(await cardImage(url)) } catch (e) { console.warn('intro: skipped image', e.message) } }
  // Without the official images (no internet) the intro still renders, with the site's own pictures.
  for (const f of ['owner/csw1-01.webp', 'owner/csw1-03.webp', 'owner/csw1-05.webp']) if (imgs.length < 5) imgs.push(await cardImage(f))
  const tab = await browser.newPage({ viewport: { width: W, height: H } })
  await tab.setContent(introPage(t, imgs.slice(0, 5)), { waitUntil: 'load' })
  await film(tab, INTRO_SECONDS, dir, 4.5)
  await tab.close()
  writeFileSync(join(dir, 'caption.txt'), t.caption + '\n')
  const { images, caption, ...info } = t
  writeFileSync(join(dir, 'info.json'), JSON.stringify({ intro: true, ...info }, null, 2) + '\n')
}

const browser = await chromium.launch()
const made = []
try {
  if (args.intro) { const dir = join(outRoot, 'intro'); await renderIntro(browser, dir); made.push(dir); console.log('intro ->', dir) }
  for (let i = 0; i < (args.intro && !args.days ? 0 : count); i++) {
    const date = new Date(Date.parse(first) + i * 864e5).toISOString().slice(0, 10)
    const card = args.card ? pool(date).cards.find(c => c.id === args.card) : pickCard(date)
    if (!card) throw new Error(`no card ${args.card}`)
    const dir = join(outRoot, args.card ? `${date}-${card.id}` : date)
    if (existsSync(join(dir, 'video.mp4')) && !args.force) { console.log(date, 'already made'); continue }
    const t = await render(browser, date, card, dir)
    made.push(dir)
    console.log(`${date}  ${card.id}  "${t.hook.top} ${t.hook.big} ${t.hook.bottom}"  ->  ${dir}`)
  }
} finally { await browser.close() }
writeFileSync(join(outRoot, 'made.txt'), made.join('\n') + '\n')
