// A countdown video: a hook, then several cards one after another (#3, #2, #1), then all of them together with a question.
import { FONTS, WHEEL, esc, W, H } from './shared.mjs'

/** t: { hook, items: [{ rank, tier, name, sub, count, unit }], end: { top, text } }; S from countdownTimes(). */
export function countdownPage(t, imgs, S) {
  const items = t.items.map((x, i) => `<div class="item" id="it${i}">
  <div class="rank"><b>${esc(x.mark ?? "#" + x.rank)}</b><span>${esc(x.tier)}</span></div>
  <div class="cws">${imgs[i].map((src, j) => `<div class="cw"><img class="im${i}" src="${src}"><div class="shine"><i class="sh${i}"></i></div></div>`).join('')}</div>
  <div class="name">${esc(x.name)}</div><div class="sub">${esc(x.sub)}</div>
  <div class="pop"><div class="num" id="n${i}">0</div><div class="unit">${x.unit}</div></div></div>`).join('')
  const row = t.items.map((x, i) => x.bonus ? '' : `<div class="rc${imgs[i].length > 1 ? ' two' : ''}" id="rc${i}"><div class="ri">${imgs[i].map(src => `<img src="${src}">`).join('')}</div><b>${esc(x.mark ?? "#" + x.rank)}</b><div class="rt">${esc(x.short)}</div><div class="rn">${esc(x.count.toLocaleString('en-US'))}${x.atLeast ? '+' : ''}</div></div>`).join('')
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#0b1724;color:#efe6d2;font-family:Inter,sans-serif}
.bg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 38%,#16406b,#0b1724 72%)}
.rays{position:absolute;left:50%;top:720px;width:1900px;height:1900px;margin:-950px 0 0 -950px;opacity:.14;
  background:repeating-conic-gradient(from 0deg,#e8b43c 0 4deg,transparent 4deg 15deg);-webkit-mask:radial-gradient(circle,#000 10%,transparent 62%)}
.brand{position:absolute;top:120px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:18px}
.brand svg{width:70px;height:70px}
.word{font:400 68px/1 Pirata,serif;color:#f5eedc}.word b{font:400 64px/1 Anton,sans-serif;color:#e8b43c;font-weight:400;margin-right:4px}
.hook{position:absolute;left:60px;right:60px;top:470px;text-align:center;text-transform:uppercase}
.hook .t{font:800 74px/1.12 Inter,sans-serif}
.hook .big{font:400 360px/1 Anton,sans-serif;color:#e8b43c;text-shadow:0 10px 50px rgba(232,180,60,.45);margin:20px 0 6px}
.hook .b{font:800 62px/1.15 Inter,sans-serif}
.item{position:absolute;left:0;right:0;top:250px;display:flex;flex-direction:column;align-items:center;text-align:center}
.rank{display:flex;align-items:center;gap:24px;margin-bottom:34px}
.rank b{font:400 120px/1 Anton,sans-serif;color:#e8b43c}
.rank span{font:800 46px/1.1 Inter,sans-serif;text-transform:uppercase;background:#ff5a4e;color:#fff;padding:16px 28px;border-radius:40px}
.cws{display:flex;gap:36px}.cw{position:relative}
.cw img{display:block;border-radius:24px;box-shadow:0 0 0 4px rgba(232,180,60,.85),0 30px 90px rgba(0,0,0,.65),0 0 140px rgba(232,180,60,.3)}
.shine{position:absolute;inset:0;border-radius:24px;overflow:hidden}
.shine i{position:absolute;top:-20%;left:-60%;width:40%;height:140%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:rotate(18deg)}
.name{font:400 72px/1.08 Anton,sans-serif;margin-top:38px}
.sub{font:600 36px/1.3 Inter,sans-serif;color:#a9b4c2;margin-top:8px}
.pop{display:flex;justify-content:center;align-items:baseline;gap:22px;margin-top:14px}
.pop .num{font:400 150px/1 Anton,sans-serif;color:#e8b43c}
.pop .unit{font:800 40px/1.15 Inter,sans-serif;text-transform:uppercase;text-align:left}
.row{position:absolute;left:30px;right:30px;top:270px;display:flex;justify-content:center;gap:34px}.row:has(.two){gap:22px}.row:has(.two) .rc:not(.two){width:300px}.row:has(.two) .rc:not(.two) img{width:300px}
.rc{width:310px;text-align:center;position:relative}
.ri{display:flex;justify-content:center;align-items:center;height:441px}.rc.two{width:330px}.rc.two .ri img{width:175px;margin:0 -6px}.rc.two .ri img:first-child{transform:rotate(-5deg)}.rc.two .ri img:last-child{transform:rotate(5deg) translateY(10px)}
.rc img{display:block;width:310px;border-radius:16px;box-shadow:0 0 0 3px rgba(232,180,60,.85),0 20px 60px rgba(0,0,0,.6)}
.rc b{white-space:nowrap;position:absolute;top:-28px;left:50%;transform:translateX(-50%);font:400 60px/1 Anton,sans-serif;color:#0b1724;background:#e8b43c;padding:6px 20px;border-radius:14px}
.rc .rt{font:800 32px/1.2 Inter,sans-serif;text-transform:uppercase;margin-top:22px;color:#a9b4c2}
.rc .rn{font:400 80px/1 Anton,sans-serif;color:#e8b43c;margin-top:6px}
.end{position:absolute;left:60px;right:60px;top:1000px;text-align:center}
.end .note{font:600 38px/1.3 Inter,sans-serif;color:#a9b4c2}
.end .q{font:800 66px/1.15 Inter,sans-serif;margin-top:34px}
.end .site{font:400 124px/1 Anton,sans-serif;color:#e8b43c;margin:34px 0 22px}
.end .bio{display:inline-block;font:800 46px/1 Inter,sans-serif;text-transform:uppercase;background:#e8b43c;color:#0b1724;padding:22px 42px;border-radius:60px}
</style></head><body>
<div class="bg"></div><div class="rays" id="rays"></div>
<div class="brand" id="brand">${WHEEL}<div class="word"><b>OP</b>Grails</div></div>
<div class="hook" id="hook"><div class="t">${esc(t.hook.top)}</div><div class="big">${esc(t.hook.big)}</div><div class="b">${esc(t.hook.bottom)}</div></div>
${items}
<div class="row" id="row">${row}</div>
<div class="end" id="end"><div class="note">${esc(t.end.note)}</div><div class="q">${esc(t.end.text)}</div><div class="site">OPGRAILS.COM</div><div class="bio">Link in bio</div></div>
<script>
window.setup = () => {
// T: when each card comes in; E: the end screen; D: the length.
const { T, E, D } = ${JSON.stringify(S)}
const COUNTS = ${JSON.stringify(t.items.map(x => x.count))}
const anims = []
const track = (id, keys) => anims.push(document.getElementById(id).animate(
  keys.map(([t, k, e]) => ({ ...k, offset: t / D, easing: e ?? 'cubic-bezier(.2,.8,.2,1)' })), { duration: D * 1000, fill: 'both' }))
const low = y => ({ opacity: 0, transform: 'translateY(' + y + 'px)' }), show = { opacity: 1, transform: 'none' }, off = { opacity: 0 }, on = { opacity: 1 }
for (let i = 0; i < COUNTS.length; i++) {
  const ims = [...document.querySelectorAll('.im' + i)], bw = ims.length > 1 ? 440 : 600, bh = ims.length > 1 ? 616 : 840
  for (const img of ims) { const fit = Math.min(bw / img.naturalWidth, bh / img.naturalHeight); img.style.width = img.naturalWidth * fit + 'px'; img.style.height = img.naturalHeight * fit + 'px' }
}

track('rays', [[0, { opacity: .1, transform: 'rotate(0deg)' }, 'linear'], [D, { opacity: .16, transform: 'rotate(' + D * 2.6 + 'deg)' }]])
track('brand', [[0, low(-30)], [0.1, low(-30)], [0.7, show], [D, show]])
track('hook', [[0, { opacity: 0, transform: 'scale(.6)' }], [0.15, { opacity: 0, transform: 'scale(.6)' }], [0.65, { opacity: 1, transform: 'scale(1.06)' }], [0.85, show],
  [T[0] - 0.2, show, 'ease-in'], [T[0] + 0.2, { opacity: 0, transform: 'scale(1.25) translateY(-120px)' }], [D, { opacity: 0, transform: 'scale(1.25) translateY(-120px)' }]])
// Each card slides in from the right and out to the left when the next one comes.
COUNTS.forEach((_, i) => {
  const a = T[i], b = i + 1 < T.length ? T[i + 1] : E
  const at = (x, r, s = 1) => ({ transform: 'translateX(' + x + 'px) rotate(' + r + 'deg) scale(' + s + ')' })
  track('it' + i, [[0, { ...at(1200, 10), opacity: 0 }], [a - 0.05, { ...at(1200, 10), opacity: 0 }], [a + 0.5, { ...at(-20, -1.5), opacity: 1 }], [a + 0.8, { ...at(0, 0), opacity: 1 }],
    [b - 0.25, { ...at(0, 0, 1.02), opacity: 1 }, 'ease-in'], [b + 0.2, { ...at(-1200, -10), opacity: 0 }], [D, { ...at(-1200, -10), opacity: 0 }]])
  document.querySelectorAll('.sh' + i).forEach((el, j) => { el.id = 'sh' + i + '_' + j; track(el.id, [[0, { left: '-60%' }], [a + 0.9, { left: '-60%' }, 'ease-in-out'], [a + 1.8, { left: '130%' }], [D, { left: '130%' }]]) })
})
// The end screen: all of them in a row, then the question.
COUNTS.forEach((_, i) => document.getElementById('rc' + i) && track('rc' + i, [[0, low(80)], [E + i * 0.15, low(80)], [E + 0.5 + i * 0.15, show], [D, show]]))
track('end', [[0, low(50)], [E + 0.5, low(50)], [E + 1, show], [D, show]])
anims.forEach(a => a.pause())
const ease = x => 1 - Math.pow(1 - x, 3)
window.seek = t => {
  anims.forEach(a => { a.currentTime = t * 1000 })
  COUNTS.forEach((n, i) => { document.getElementById('n' + i).textContent = Math.round(ease(Math.min(1, Math.max(0, (t - T[i] - 0.6) / 1.3))) * n).toLocaleString('en-US') })
}
window.seek(0)
}
</script></body></html>`
}

/** Scene starts from the voice line lengths: d.hook, d.item0.., d.cta. */
export function countdownTimes(d, n) {
  const T = []
  let t = Math.max(2.4, 0.3 + d.hook + 0.2)
  for (let i = 0; i < n; i++) { T.push(t); t += Math.max(3, 0.4 + d['item' + i] + 0.3) }
  const E = t
  const D = E + Math.max(3, 0.3 + d.cta + 0.7)
  const at = { hook: 0.3, cta: E + 0.3 }
  T.forEach((x, i) => { at['item' + i] = x + 0.4 })
  return { S: { T, E, D }, at, D }
}
