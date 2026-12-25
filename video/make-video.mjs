// Makes the daily OPGrails video: a 1080x1920 MP4 (about 20 to 30 seconds) with one card, a fact
// about it, the site address and a voice-over, plus the caption to post with it and a cover image.
//
//   node --experimental-strip-types make-video.mjs                     today's video
//   node --experimental-strip-types make-video.mjs --date 2026-12-06 --days 7
//   node --experimental-strip-types make-video.mjs --card OP12-071_C   one card, any day
//
// Each video goes to out/<date>/ (video.mp4, cover.jpg, caption.txt, info.json).
// The page is drawn in Chromium (Playwright), one screenshot per frame, and ffmpeg joins the frames.
// The voice-over is made by tts.py (Kokoro). The scenes last as long as their voice line, so they
// stay in step. With no voice model (VOICE=off, or no video/models/), lengths are estimated and the video is silent.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { spawn, execFileSync } from 'node:child_process'
import { chromium } from 'playwright'
import { pickCard, videoText, pool, introText, voiceLines, introLines, stories } from './pick.mjs'
import { introPage, introTimes } from './intro.mjs'
import { countdownPage, countdownTimes } from './countdown.mjs'
import { FONTS, WHEEL, esc, W, H } from './shared.mjs'

const here = import.meta.dirname
const FPS = 30

const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(a => { const [k, ...v] = a.trim().split(' '); return [k, v.join(' ') || true] }))
const first = args.date ?? new Date().toISOString().slice(0, 10)
const count = Number(args.days ?? 1)
const outRoot = resolve(args.out ?? join(here, 'out'))

const fileImage = file => `data:image/${file.split('.').pop()};base64,${readFileSync(file).toString('base64')}`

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


function page(t, img, S, img2) {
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
.pop .num{font:400 ${t.stat && t.stat.num.length > 5 ? 110 : 150}px/1 Anton,sans-serif;color:#e8b43c}
.pop .unit{font:800 40px/1.15 Inter,sans-serif;text-transform:uppercase;text-align:left}
.fact{position:absolute;left:70px;right:70px;top:960px;padding:46px 50px;border-radius:32px;background:rgba(11,23,36,.82);border:3px solid rgba(232,180,60,.6)}
.cmp{position:absolute;left:50%;top:230px;width:800px;margin-left:-400px}
.cmp img{display:block;width:100%;border-radius:22px;box-shadow:0 0 0 4px rgba(232,180,60,.85),0 30px 90px rgba(0,0,0,.65)}
.cmp b{position:absolute;left:-14px;font:800 34px/1 Inter,sans-serif;text-transform:uppercase;padding:12px 20px;border-radius:30px;background:#e8b43c;color:#0b1724}
.cmp .l1{top:40px;background:#ff5a4e;color:#fff}.cmp .l2{top:52%}
.vs{position:absolute;left:60px;right:60px;top:250px;display:flex;justify-content:center;gap:50px}
.vs .side{width:430px;display:flex;flex-direction:column;align-items:center;text-align:center;position:relative}
.vs img{display:block;width:430px;border-radius:20px;box-shadow:0 0 0 4px rgba(232,180,60,.85),0 24px 70px rgba(0,0,0,.6)}
.vs .badge{position:absolute;top:-26px;font:800 34px/1 Inter,sans-serif;text-transform:uppercase;padding:12px 22px;border-radius:30px;background:#ff5a4e;color:#fff;z-index:2}
.vs .tag{font:700 32px/1.2 Inter,sans-serif;color:#a9b4c2;margin-top:24px}
.vs .copies{font:400 84px/1 Anton,sans-serif;margin-top:10px}.vs .copies small{font:800 32px/1 Inter,sans-serif;text-transform:uppercase;margin-left:10px}
.vs .price{font:400 92px/1 Anton,sans-serif;color:#e8b43c;margin-top:12px}.vs .price small{font:800 28px/1 Inter,sans-serif;color:#a9b4c2;margin-left:10px}
.zoom{width:100%;border-radius:14px;border:3px solid #e8b43c;margin:6px 0 22px;background-repeat:no-repeat}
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
<div class="pop" id="pop"><div class="num" id="num">${t.stat ? esc(t.stat.num) : 0}</div><div class="unit">${t.stat ? t.stat.unit : t.printRun ? 'given out<br>so far' : t.atLeast ? 'copies or<br>more' : t.population === 1 ? 'copy<br>given out' : 'copies<br>given out'}</div></div></div>
${t.compare ? `<div class="cmp" id="cmp"><img src="${fileImage(join(here, t.compare.image))}"><b class="l1">${esc(t.compare.top)}</b><b class="l2">${esc(t.compare.bottom)}</b></div>` : ''}
${t.versus ? `<div class="vs" id="cmp">${[[img, t.versus.left], [img2, t.versus.right]].map(([src, x]) => `<div class="side"><b class="badge">${esc(x.badge)}</b><img src="${src}"><div class="tag">${esc(x.tag)}</div><div class="copies">${esc(x.copies)}<small>copies</small></div><div class="price">${esc(x.price)}<small>PSA 10</small></div></div>`).join('')}</div>` : ''}
<div class="fact" id="fact"${t.versus ? ' style="top:1300px;padding:36px 46px"' : t.compare ? ' style="top:1110px"' : ''}><h3>${t.zoom ? 'Look closer' : 'Did you know?'}</h3>${t.zoom ? `<div class="zoom" style="background-image:url(${img});background-size:${100 / t.zoom.w}% auto;background-position:${t.zoom.w < 1 ? (t.zoom.x / (1 - t.zoom.w)) * 100 : 0}% ${(t.zoom.y / (1 - t.zoom.h)) * 100}%;aspect-ratio:${t.zoom.w} / ${t.zoom.h * (t.ratio ?? 1.4227)}"></div>` : ''}<p>${esc(t.fact)}</p><small>Source: ${esc(t.factSource)}</small></div>
<div class="cta" id="cta"><div class="q">${esc(t.cta?.text ?? 'How rare are your cards?')}</div><div class="site">OPGRAILS.COM</div><div class="bio">Link in bio</div></div>
<script>
window.setup = () => {
// Scene starts in seconds (card, fact, end screen) and the length, set by the voice-over.
const { c, f, e, D } = ${JSON.stringify(S)}
const POP = ${t.stat ? 'null' : t.population ?? 0}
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

track('rays', [[0, { opacity: 0, transform: 'rotate(0deg)' }, 'linear'], [c - 0.3, { opacity: 0, transform: 'rotate(7deg)' }, 'linear'], [c + 0.5, { opacity: .16, transform: 'rotate(10deg)' }, 'linear'], [D, { opacity: .16, transform: 'rotate(' + (10 + D * 2.6) + 'deg)' }]])
track('brand', [[0, low(-30)], [0.1, low(-30)], [0.7, show], [f - 0.1, show], [f + 0.2, off], [e, off], [e + 0.4, on], [D, on]])
// The hook, until the card comes in.
track('hook', [[0, { opacity: 0, transform: 'scale(.6)' }], [0.15, { opacity: 0, transform: 'scale(.6)' }], [0.65, { opacity: 1, transform: 'scale(1.06)' }], [0.85, { opacity: 1, transform: 'scale(1)' }],
  [c - 0.2, { opacity: 1, transform: 'scale(1)' }, 'ease-in'], [c + 0.25, { opacity: 0, transform: 'scale(1.25) translateY(-120px)' }], [D, { opacity: 0, transform: 'scale(1.25) translateY(-120px)' }]])
// The card, its name and the count; then the card moves up for the fact.
track('card', [[0, pos(1920, .7, 8)], [c, pos(1920, .7, 8)], [c + 0.6, pos(mid - 30, 1.03, -2)], [c + 0.9, pos(mid, 1, 0), 'ease-in-out'], [f, pos(mid - 12, 1.035, 0), 'ease-in-out'], [f + 0.6, pos(up, small, 0)], [D, pos(up, small, 0)]])
track('shine', [[0, { left: '-60%' }], [c + 1, { left: '-60%' }, 'ease-in-out'], [c + 1.9, { left: '130%' }], [e + 0.1, { left: '-60%' }, 'ease-in-out'], [e + 1, { left: '130%' }], [D, { left: '130%' }]])
track('label', [[0, low(40)], [c + 0.6, low(40)], [c + 1.1, show], [f - 0.1, show], [f + 0.2, off], [D, off]])
track('pop', [[0, low(40)], [c + 1, low(40)], [c + 1.5, show], [f - 0.1, show], [f + 0.2, off], [D, off]])
if (${!!(t.compare || t.versus)}) {
  track('cmp', [[0, low(60)], [f + 0.2, low(60)], [f + 0.7, show], [e - 0.2, show], [e + 0.1, off], [D, off]])
  anims.find(a => a.effect.target.id === 'card').cancel()
  anims.splice(anims.findIndex(a => a.effect.target.id === 'card'), 1)
  track('card', [[0, pos(1920, .7, 8)], [c, pos(1920, .7, 8)], [c + 0.6, pos(mid - 30, 1.03, -2)], [c + 0.9, pos(mid, 1, 0), 'ease-in-out'], [f, { ...pos(mid - 12, 1.035, 0), opacity: 1 }], [f + 0.3, { ...pos(mid - 12, 1.035, 0), opacity: 0 }], [e, { ...pos(up, small, 0), opacity: 0 }], [e + 0.5, { ...pos(up, small, 0), opacity: 1 }], [D, { ...pos(up, small, 0), opacity: 1 }]])
}
track('fact', [[0, low(60)], [f + 0.3, low(60)], [f + 0.8, show], [e - 0.2, show], [e + 0.1, off], [D, off]])
// The end screen: where to see it.
track('cta', [[0, low(50)], [e + 0.1, low(50)], [e + 0.6, show], [D, show]])
anims.forEach(a => a.pause())
const ease = x => 1 - Math.pow(1 - x, 3)
window.seek = t => {
  anims.forEach(a => { a.currentTime = ms(t) })
  const p = Math.min(1, Math.max(0, (t - c - 1.1) / 1.4))
  if (POP !== null) document.getElementById('num').textContent = Math.round(ease(p) * POP).toLocaleString('en-US')
}
window.seek(0)
}
</script></body></html>`
}

/** Plays the page's seek(t) frame by frame into an MP4, and saves a cover image at coverAt seconds. */
async function film(tab, seconds, dir, coverAt, voice) {
  await tab.evaluate(() => document.fonts.ready)
  await tab.evaluate(() => window.setup())
  mkdirSync(dir, { recursive: true })
  // Frames go straight into ffmpeg. Each voice line is placed at its start time; with no voice a silent
  // sound track is added, because some apps reject videos without one.
  const clips = voice?.clips ?? []
  const audio = clips.length
    ? [...clips.flatMap(c => ['-i', c.file]), '-filter_complex',
      clips.map((c, i) => `[${i + 1}:a]adelay=delays=${Math.round(c.at * 1000)}:all=1[a${i}]`).join(';') + ';' +
      clips.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${clips.length}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100,apad[aout]`,
      '-map', '0:v', '-map', '[aout]']
    : ['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100']
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    ...audio, '-shortest', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-color_range', 'tv', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
    '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-movflags', '+faststart', join(dir, 'video.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] })
  const done = new Promise((ok, fail) => ff.on('close', c => (c ? fail(new Error('ffmpeg ' + c)) : ok())))
  for (let f = 0; f < Math.round(FPS * seconds); f++) {
    await tab.evaluate(s => window.seek(s), f / FPS)
    const shot = await tab.screenshot({ type: 'jpeg', quality: 92 })
    if (!ff.stdin.write(shot)) await new Promise(r => ff.stdin.once('drain', r))
  }
  ff.stdin.end()
  await done
  await tab.evaluate(s => window.seek(s), coverAt)
  await tab.screenshot({ type: 'jpeg', quality: 90, path: join(dir, 'cover.jpg') })
}

/**
 * Makes the voice lines into dir/voice/<id>.wav and returns each line's length in seconds.
 * Without the voice model, guesses the length from the number of words and makes no audio.
 */
function speakLines(lines, dir) {
  const models = process.env.KOKORO_DIR ?? join(here, 'models')
  if (process.env.VOICE !== 'off' && existsSync(join(models, 'kokoro-v1.0.onnx'))) {
    const out = join(dir, 'voice')
    mkdirSync(out, { recursive: true })
    writeFileSync(join(out, 'lines.json'), JSON.stringify(lines))
    const lengths = JSON.parse(execFileSync(process.env.PYTHON ?? 'python3', [join(here, 'tts.py'), join(out, 'lines.json'), out], { encoding: 'utf8' }).trim().split('\n').pop())
    return { lengths, file: id => join(out, id + '.wav') }
  }
  console.warn('no voice model: making a silent video')
  return { lengths: Object.fromEntries(lines.map(l => [l.id, l.text.split(/\s+/).length / 2.7])), file: null }
}

/** Scene starts for a daily video from its voice line lengths. */
function dailyTimes(d) {
  const c = Math.max(2, 0.3 + d.hook + 0.15)
  const f = c + Math.max(3, 0.4 + d.card + 0.25)
  const e = f + Math.max(2.6, 0.4 + d.fact + 0.3)
  const D = e + Math.max(2.4, 0.2 + d.cta + 0.6)
  return { S: { c, f, e, D }, at: { hook: 0.3, card: c + 0.4, fact: f + 0.4, cta: e + 0.2 }, D }
}

// Instagram allows at most 5 hashtags: keep the first 5.
const capTags = text => { let n = 0; return text.replace(/#[A-Za-z]\w* ?/g, m => (++n <= 5 ? m : '')).replace(/ +$/gm, '') }

const clipsFor = (v, at) => (v.file ? Object.entries(at).map(([id, t]) => ({ file: v.file(id), at: t })) : [])

async function render(browser, date, card, dir) {
  const t = videoText(card, args.story ?? card.id)
  // --placeholder: when the official image can't be downloaded (testing offline), use one from the site.
  const img = t.image ? fileImage(join(here, t.image)) : await cardImage(t.imageUrl).catch(e => { if (args.placeholder) return cardImage('owner/csw1-01.webp'); throw e })
  // A versus story shows a second card beside this one.
  const other = t.versus && pool(date).cards.find(x => x.id === t.versus.card)
  if (t.versus && !other) throw new Error(`no card ${t.versus.card}`)
  const img2 = other && await cardImage(other.imageUrl).catch(e => { if (args.placeholder) return cardImage('owner/csw1-03.webp'); throw e })
  const tab = await browser.newPage({ viewport: { width: W, height: H } })
  mkdirSync(dir, { recursive: true })
  const lines = voiceLines(t)
  const v = speakLines(lines, dir)
  const { S, at, D } = dailyTimes(v.lengths)
  await tab.setContent(page(t, img, S, img2), { waitUntil: 'load' })
  await film(tab, D, dir, S.c + 2.6, { clips: clipsFor(v, at) })
  writeFileSync(join(dir, 'voice-over.txt'), lines.map(l => l.text).join('\n') + '\n')
  await tab.close()
  writeFileSync(join(dir, 'caption.txt'), capTags(t.caption) + '\n')
  const { imageUrl, caption, ...info } = t
  writeFileSync(join(dir, 'info.json'), JSON.stringify({ date, ...info }, null, 2) + '\n')
  return t
}

/** A countdown story: several cards one after another, then all of them with a question. */
async function renderCountdown(browser, date, t, dir) {
  const { cards } = pool(date)
  const imgs = []
  // An item can show two cards (a tie): card and pair.
  for (const x of t.items) {
    const set = []
    for (const id of [x.card, x.pair].filter(Boolean)) {
      const c = cards.find(c => c.id === id)
      if (!c) throw new Error(`no card ${id}`)
      set.push(await cardImage(c.imageUrl).catch(e => { if (args.placeholder) return cardImage('owner/csw1-01.webp'); throw e }))
    }
    imgs.push(set)
  }
  const tab = await browser.newPage({ viewport: { width: W, height: H } })
  mkdirSync(dir, { recursive: true })
  const lines = [{ id: 'hook', text: t.voice.hook }, ...t.items.map((x, i) => ({ id: 'item' + i, text: x.voice })), { id: 'cta', text: t.voice.cta }]
  const v = speakLines(lines, dir)
  const { S, at, D } = countdownTimes(v.lengths, t.items.length)
  await tab.setContent(countdownPage(t, imgs, S), { waitUntil: 'load' })
  await film(tab, D, dir, S.E + 1.5, { clips: clipsFor(v, at) })
  writeFileSync(join(dir, 'voice-over.txt'), lines.map(l => l.text).join('\n') + '\n')
  await tab.close()
  writeFileSync(join(dir, 'caption.txt'), capTags(t.caption) + '\n')
  const { caption, ...info } = t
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
  mkdirSync(dir, { recursive: true })
  const lines = introLines(t)
  const v = speakLines(lines, dir)
  const { S, at, D } = introTimes(v.lengths)
  await tab.setContent(introPage(t, imgs.slice(0, 5), S), { waitUntil: 'load' })
  await film(tab, D, dir, S.L + 1.2, { clips: clipsFor(v, at) })
  writeFileSync(join(dir, 'voice-over.txt'), lines.map(l => l.text).join('\n') + '\n')
  await tab.close()
  writeFileSync(join(dir, 'caption.txt'), capTags(t.caption) + '\n')
  const { images, caption, ...info } = t
  writeFileSync(join(dir, 'info.json'), JSON.stringify({ intro: true, ...info }, null, 2) + '\n')
}

const browser = await chromium.launch()
const made = []
try {
  if (args.intro) { const dir = join(outRoot, 'intro'); await renderIntro(browser, dir); made.push(dir); console.log('intro ->', dir) }
  for (let i = 0; i < (args.intro && !args.days ? 0 : count); i++) {
    const date = new Date(Date.parse(first) + i * 864e5).toISOString().slice(0, 10)
    // --story <key>: a hand-written story that isn't one card's own (it names the card it shows).
    const cardId = args.story ? stories[args.story]?.card : args.card
    const card = cardId ? pool(date).cards.find(c => c.id === cardId) : pickCard(date)
    if (!card) throw new Error(`no card ${args.card}`)
    // --voices a,b,c makes one copy per voice, to compare them.
    for (const voice of args.voices ? String(args.voices).split(',') : [null]) {
      // A voice can carry its own pace: "af_bella@1.25". Blends: "af_bella:0.6+af_heart:0.4".
      if (voice) { const [name, speed] = voice.split('@'); process.env.VOICE = name; if (speed) process.env.VOICE_SPEED = speed; else delete process.env.VOICE_SPEED }
      const dir = join(outRoot, (args.story ? `${date}-${args.story}` : args.card ? `${date}-${card.id}` : date) + (voice ? `-${voice.replace(/[^\w.]+/g, '_')}` : ''))
      if (existsSync(join(dir, 'video.mp4')) && !args.force) { console.log(date, 'already made'); continue }
      const t = stories[args.story]?.countdown ? await renderCountdown(browser, date, stories[args.story], dir) : await render(browser, date, card, dir)
      made.push(dir)
      console.log(`${date}  ${card.id}  "${t.hook.top} ${t.hook.big} ${t.hook.bottom}"  ->  ${dir}`)
    }
  }
} finally { await browser.close() }
writeFileSync(join(outRoot, 'made.txt'), made.join('\n') + '\n')
