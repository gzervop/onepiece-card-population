// The intro video: what OPGrails is, for the first post on each account.
import { FONTS, WHEEL, W, H } from './shared.mjs'

/** S: scene starts and length in seconds, from introTimes(). */
export function introPage(t, imgs, S) {
  const fan = imgs.map((src, i) => `<img class="fc" id="fc${i}" src="${src}">`).join('')
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#0b1724;color:#efe6d2;font-family:Inter,sans-serif}
.bg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 35%,#16406b,#0b1724 70%)}
.rays{position:absolute;left:50%;top:700px;width:2000px;height:2000px;margin:-1000px 0 0 -1000px;
  background:repeating-conic-gradient(from 0deg,#e8b43c 0 4deg,transparent 4deg 15deg);-webkit-mask:radial-gradient(circle,#000 10%,transparent 62%)}
.wave{position:absolute;left:-10%;right:-10%;bottom:-40px;height:330px;background:#1b5f95;border-radius:50% 50% 0 0/100% 100% 0 0;opacity:.55}
.s{position:absolute;left:70px;right:70px;text-align:center}
.q{top:560px}.q div{font:800 92px/1.12 Inter,sans-serif}.q em{font-style:normal;color:#e8b43c}
.logo{top:520px}.logo svg{width:300px;height:300px}
.word{font:400 220px/1 Pirata,serif;color:#f5eedc;margin-top:20px}.word b{font:400 210px/1 Anton,sans-serif;color:#e8b43c;font-weight:400;margin-right:8px}
.tag{font:800 44px/1.3 Inter,sans-serif;letter-spacing:6px;color:#e8b43c;text-transform:uppercase;margin-top:26px}
.fan{position:absolute;left:50%;top:330px;width:0;height:0}
.fc{position:absolute;width:330px;border-radius:18px;box-shadow:0 0 0 3px rgba(232,180,60,.8),0 24px 60px rgba(0,0,0,.6)}
.stats{top:1010px;display:flex;justify-content:center;gap:80px}
.stat .n{font:400 170px/1 Anton,sans-serif;color:#e8b43c}.stat .l{font:800 40px/1.2 Inter,sans-serif;text-transform:uppercase}
.points{top:960px;text-align:left;display:flex;flex-direction:column;gap:44px;padding:0 20px}
.pt{display:flex;gap:30px;align-items:flex-start;font:800 54px/1.2 Inter,sans-serif}
.pt i{flex:none;width:70px;height:70px;border-radius:35px;background:#e8b43c;color:#0b1724;font:800 46px/70px Inter,sans-serif;text-align:center;font-style:normal}
.cta{top:470px}
.cta .f{font:800 70px/1.2 Inter,sans-serif}.cta .f em{font-style:normal;color:#e8b43c}
.cta .site{font:400 150px/1 Anton,sans-serif;color:#e8b43c;margin:60px 0 30px}
.cta .bio{display:inline-block;font:800 56px/1 Inter,sans-serif;text-transform:uppercase;background:#e8b43c;color:#0b1724;padding:28px 52px;border-radius:70px}
.cta svg{width:150px;height:150px;margin-bottom:40px}
</style></head><body>
<div class="bg"></div><div class="rays" id="rays"></div><div class="wave"></div>
<div class="s q" id="q"><div id="q1">How many copies</div><div id="q2">of your prize card</div><div id="q3"><em>actually exist?</em></div></div>
<div class="s logo" id="logo"><div id="wheel">${WHEEL}</div><div class="word"><b>OP</b>Grails</div><div class="tag">Prize card log of the Grand Line</div></div>
<div class="fan" id="fan">${fan}</div>
<div class="s stats" id="stats"><div class="stat"><div class="n" id="n1">0</div><div class="l">prize cards</div></div><div class="stat"><div class="n" id="n2">0</div><div class="l">events counted</div></div></div>
<div class="s points" id="points">
  <div class="pt" id="p1"><i>✓</i><span>The population of every One Piece prize card</span></div>
  <div class="pt" id="p2"><i>✓</i><span>Counted from the official event pages</span></div>
  <div class="pt" id="p3"><i>✓</i><span>Treasure Cups, Regionals, Finals and World Finals</span></div>
</div>
<div class="s cta" id="cta">${WHEEL}<div class="f">A new card fact<br><em>every day.</em> Follow!</div><div class="site">OPGRAILS.COM</div><div class="bio">Link in bio</div></div>
<script>
window.setup = () => {
// Scene starts in seconds (name, cards, points, end screen) and the length, set by the voice-over.
const { L, F, P, C, D } = ${JSON.stringify(S)}
const CARDS = ${t.cards}, EVENTS = ${t.events}
const anims = []
const track = (id, keys) => anims.push(document.getElementById(id).animate(
  keys.map(([t, k, e]) => ({ ...k, offset: t / D, easing: e ?? 'cubic-bezier(.2,.8,.2,1)' })), { duration: D * 1000, fill: 'both' }))
const low = y => ({ opacity: 0, transform: 'translateY(' + y + 'px)' }), show = { opacity: 1, transform: 'none' }, off = { opacity: 0 }, on = { opacity: 1 }

track('rays', [[0, { opacity: .08, transform: 'rotate(0deg)' }, 'linear'], [D, { opacity: .18, transform: 'rotate(' + D * 3.3 + 'deg)' }]])
// The question.
track('q1', [[0, low(60)], [0.15, low(60)], [0.6, show], [D, show]])
track('q2', [[0, low(60)], [0.6, low(60)], [1.05, show], [D, show]])
track('q3', [[0, { opacity: 0, transform: 'scale(.5)' }], [1.1, { opacity: 0, transform: 'scale(.5)' }], [1.5, { opacity: 1, transform: 'scale(1.1)' }], [1.7, show], [D, show]])
track('q', [[0, on], [L - 0.3, on, 'ease-in'], [L + 0.05, { opacity: 0, transform: 'scale(1.2)' }], [D, off]])
// The name.
track('logo', [[0, { opacity: 0, transform: 'scale(.7)' }], [L, { opacity: 0, transform: 'scale(.7)' }], [L + 0.5, { opacity: 1, transform: 'scale(1)' }], [F - 0.3, show, 'ease-in'], [F + 0.1, { opacity: 0, transform: 'translateY(-200px)' }], [D, off]])
track('wheel', [[0, { transform: 'rotate(-200deg)' }], [L, { transform: 'rotate(-200deg)' }], [L + 1, { transform: 'rotate(0deg)' }, 'linear'], [D, { transform: 'rotate(40deg)' }]])
// A fan of famous cards and the numbers, then what the site does.
const n = ${imgs.length}
for (let i = 0; i < n; i++) {
  const k = i - (n - 1) / 2, x = k * 150 - 165, y = Math.abs(k) * 40, r = k * 9
  const at = (dx, dy, s, rr) => ({ transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rr + 'deg) scale(' + s + ')' })
  const t0 = F + i * 0.12
  track('fc' + i, [[0, { ...at(x, 1700, .8, r * 2), opacity: 0 }], [t0, { ...at(x, 1700, .8, r * 2), opacity: 0 }], [t0 + 0.6, { ...at(x, y, 1, r), opacity: 1 }], [P - 0.1, { ...at(x, y, 1, r), opacity: 1 }, 'ease-in-out'],
    [P + 0.5, { ...at(x * .75, y * .75 - 60, .78, r), opacity: 1 }], [C - 0.3, { ...at(x * .75, y * .75 - 60, .78, r), opacity: 1 }], [C + 0.1, { ...at(x * .75, y * .75 - 400, .78, r), opacity: 0 }], [D, { opacity: 0 }]])
}
track('stats', [[0, low(60)], [F + 0.6, low(60)], [F + 1.1, show], [P - 0.2, show], [P + 0.1, off], [D, off]])
const gap = Math.max(0.6, (C - P - 1.2) / 3)
track('p1', [[0, low(50)], [P + 0.4, low(50)], [P + 0.8, show], [D, show]])
track('p2', [[0, low(50)], [P + 0.4 + gap, low(50)], [P + 0.8 + gap, show], [D, show]])
track('p3', [[0, low(50)], [P + 0.4 + gap * 2, low(50)], [P + 0.8 + gap * 2, show], [D, show]])
track('points', [[0, on], [C - 0.3, on], [C, off], [D, off]])
// Follow and visit.
track('cta', [[0, low(60)], [C + 0.1, low(60)], [C + 0.6, show], [D, show]])
anims.forEach(a => a.pause())
const ease = x => 1 - Math.pow(1 - x, 3)
window.seek = t => {
  anims.forEach(a => { a.currentTime = t * 1000 })
  const p = ease(Math.min(1, Math.max(0, (t - F - 1) / 1.5)))
  document.getElementById('n1').textContent = Math.round(p * CARDS).toLocaleString('en-US')
  document.getElementById('n2').textContent = Math.round(p * EVENTS).toLocaleString('en-US')
}
window.seek(0)
}
</script></body></html>`
}

/** Scene starts from the length of each voice line (seconds), with room to read and breathe. */
export function introTimes(d) {
  const L = Math.max(2.8, 0.3 + d.q + 0.3)
  const F = L + Math.max(2.6, 0.4 + d.logo + 0.3)
  const P = F + Math.max(3.2, 0.5 + d.stats + 0.3)
  const C = P + Math.max(3.6, 0.4 + d.points + 0.3)
  const D = C + Math.max(3.2, 0.4 + d.cta + 0.7)
  const at = { q: 0.3, logo: L + 0.4, stats: F + 0.5, points: P + 0.4, cta: C + 0.4 }
  return { S: { L, F, P, C, D }, at, D }
}
