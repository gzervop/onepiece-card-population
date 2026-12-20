// Draws the share picture of a list's three rarest cards, for the phone share sheet and for
// download, in three shapes: wide (1200×630, for links and X), portrait (1080×1350, for an
// Instagram or Facebook post) and story (1080×1920, for stories and reels). The grid thumbnails
// are served from this site, so the canvas can be exported.

export interface ShareStat { value: string; label: string }
export interface ShareCard { name: string; cardNumber: string; variant: string; copies: string; img: string | null }
export type ShareFormat = 'wide' | 'portrait' | 'story'

export const SHARE_SIZE: Record<ShareFormat, [number, number]> = { wide: [1200, 630], portrait: [1080, 1350], story: [1080, 1920] }

export interface ShareOptions {
  /** "Motzo's collection" */
  name: string
  /** The collector title on the gold plaque, e.g. "Top 8 Legend"; empty for none. */
  badge: string
  stats: ShareStat[]
  label: 'rarest' | 'wanted'
  cards: ShareCard[]
  format: ShareFormat
  /** Adds a GIVEAWAY ribbon and a line on how to enter. */
  giveaway: boolean
}

type G = CanvasRenderingContext2D & { letterSpacing?: string }

const GOLD = '#f2b65a', GOLD_LIGHT = '#ffe3a3', CREAM = '#fff8e8'
const TITLE_FONT = "'Cinzel Decorative', 'Cinzel', Georgia, serif"
const KICKER_FONT = "Cinzel, Georgia, serif"
const NAME_FONT = "'Pirata One', Georgia, serif"
const NUM_FONT = 'Anton, Impact, sans-serif'
const BODY_FONT = 'Inter, system-ui, sans-serif'

// The two picture-only fonts load the first time a picture is drawn, so the page itself doesn't wait for them.
let fontsReady: Promise<void> | null = null
function loadFonts(): Promise<void> {
  if (fontsReady) return fontsReady
  fontsReady = (async () => {
    try {
      const href = 'https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700;900&family=Cinzel:wght@600;800&display=swap'
      if (!document.querySelector(`link[href="${href}"]`)) {
        const link = document.createElement('link')
        link.rel = 'stylesheet'; link.href = href
        await new Promise<void>(res => { link.onload = link.onerror = () => res(); document.head.appendChild(link) })
      }
      await Promise.all([
        `900 40px ${TITLE_FONT}`, `800 20px ${KICKER_FONT}`, `400 60px ${NAME_FONT}`, `400 50px ${NUM_FONT}`, `700 20px ${BODY_FONT}`,
      ].map(f => document.fonts.load(f)))
    } catch { /* system fonts stand in */ }
  })()
  return fontsReady
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise(res => {
    const i = new Image()
    i.crossOrigin = 'anonymous'
    i.onload = () => res(i)
    i.onerror = () => res(null)
    i.src = src
  })
}

function roundRect(g: G, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath()
}

function fit(g: G, text: string, max: number): string {
  if (g.measureText(text).width <= max) return text
  let t = text
  while (t.length > 1 && g.measureText(t + '…').width > max) t = t.slice(0, -1)
  return t + '…'
}

/** Largest font size, from `size` down, at which the text fits the width. */
function fitSize(g: G, text: string, font: (px: number) => string, size: number, max: number, min: number): number {
  let px = size
  g.font = font(px)
  while (px > min && g.measureText(text).width > max) { px -= 2; g.font = font(px) }
  return px
}

function spacing(g: G, px: number) { if ('letterSpacing' in g) g.letterSpacing = `${px}px` }

function goldGradient(g: G, y0: number, y1: number) {
  const gr = g.createLinearGradient(0, y0, 0, y1)
  gr.addColorStop(0, '#fff1c4'); gr.addColorStop(0.45, '#f7c867'); gr.addColorStop(0.55, '#e09a32'); gr.addColorStop(1, '#ffd98a')
  return gr
}

/** Words into at most `max` lines that each fit the width. */
function wrap(g: G, text: string, width: number, max: number): string[] {
  const lines: string[] = []
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1]
    if (last !== undefined && g.measureText(last + ' ' + word).width <= width) lines[lines.length - 1] = last + ' ' + word
    else lines.push(word)
  }
  if (lines.length > max) lines.splice(max - 1, lines.length, lines.slice(max - 1).join(' '))
  return lines.map(l => fit(g, l, width))
}

/** The OPGrails ship's wheel, as on the site's header. */
function wheel(g: G, cx: number, cy: number, r: number) {
  g.save(); g.translate(cx, cy); g.strokeStyle = g.fillStyle = GOLD; g.lineWidth = r * 0.1; g.lineCap = 'round'
  g.beginPath(); g.arc(0, 0, r * 0.6, 0, Math.PI * 2); g.stroke()
  g.beginPath(); g.arc(0, 0, r * 0.18, 0, Math.PI * 2); g.stroke()
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, s = Math.sin(a), c = -Math.cos(a)
    g.beginPath(); g.moveTo(s * r * 0.18, c * r * 0.18); g.lineTo(s * r * 0.92, c * r * 0.92); g.stroke()
    g.beginPath(); g.arc(s * r * 0.92, c * r * 0.92, r * 0.1, 0, Math.PI * 2); g.fill()
  }
  g.restore()
}

/** Night sea: deep gradient, a glow and gold rays behind the cards, a scatter of stars, a wave at the foot, a double gold frame. */
function background(g: G, W: number, H: number, glowX: number, glowY: number, glowR: number) {
  const bg = g.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#07182f'); bg.addColorStop(0.55, '#0f2f55'); bg.addColorStop(1, '#174573')
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  // Rays
  g.save(); g.translate(glowX, glowY)
  const rays = 18
  for (let k = 0; k < rays; k++) {
    const a = k * Math.PI * 2 / rays
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, glowR * 2.6, a, a + Math.PI / rays * 0.8); g.closePath()
    g.fillStyle = 'rgba(255,214,130,.05)'; g.fill()
  }
  g.restore()
  const glow = g.createRadialGradient(glowX, glowY, 0, glowX, glowY, glowR)
  glow.addColorStop(0, 'rgba(255,205,110,.38)'); glow.addColorStop(1, 'rgba(255,205,110,0)')
  g.fillStyle = glow; g.fillRect(0, 0, W, H)
  // Stars, the same every time
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let k = 0; k < Math.round(W * H / 9000); k++) {
    const x = rnd() * W, y = rnd() * H * 0.8, r = rnd() * 1.6 + 0.3
    g.fillStyle = `rgba(255,240,210,${(0.15 + rnd() * 0.5).toFixed(2)})`
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill()
  }
  // Waves
  for (const [off, amp, alpha] of [[90, 14, 0.22], [60, 10, 0.32]] as const) {
    g.fillStyle = `rgba(47,127,181,${alpha})`
    g.beginPath(); g.moveTo(0, H - off)
    for (let x = 0; x <= W; x += 30) g.lineTo(x, H - off + Math.sin(x / 80 + off) * amp)
    g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill()
  }
  // Frame: a gold line and a fine inner one, with corner diamonds
  g.strokeStyle = goldGradient(g, 0, H); g.lineWidth = 5; roundRect(g, 16, 16, W - 32, H - 32, 24); g.stroke()
  g.strokeStyle = 'rgba(242,182,90,.4)'; g.lineWidth = 1.5; roundRect(g, 28, 28, W - 56, H - 56, 16); g.stroke()
  g.fillStyle = GOLD
  for (const [x, y] of [[28, 28], [W - 28, 28], [28, H - 28], [W - 28, H - 28]]) {
    g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 9, y); g.lineTo(x, y + 9); g.lineTo(x - 9, y); g.closePath(); g.fill()
  }
}

/** The collector title on a gold plaque with swallow-tail ends; returns its height. */
function plaque(g: G, text: string, cx: number, y: number, maxW: number, size: number): number {
  const label = text.toUpperCase()
  spacing(g, size * 0.08)
  const px = fitSize(g, label, p => `900 ${p}px ${TITLE_FONT}`, size, maxW - size * 3.2, 14)
  const tw = g.measureText(label).width
  const h = px * 1.9, w = tw + px * 3.2, x = cx - w / 2, tail = h * 0.45
  // Tails
  g.fillStyle = '#b97a22'
  for (const side of [-1, 1]) {
    const ex = side < 0 ? x : x + w
    g.beginPath(); g.moveTo(ex - side * tail * 0.2, y + h * 0.2); g.lineTo(ex + side * tail, y + h * 0.2)
    g.lineTo(ex + side * tail * 0.55, y + h * 0.6); g.lineTo(ex + side * tail, y + h); g.lineTo(ex - side * tail * 0.2, y + h); g.closePath(); g.fill()
  }
  g.save()
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6
  roundRect(g, x, y, w, h, h * 0.18); g.fillStyle = goldGradient(g, y, y + h); g.fill()
  g.restore()
  g.strokeStyle = 'rgba(90,55,10,.55)'; g.lineWidth = 2; roundRect(g, x + 5, y + 5, w - 10, h - 10, h * 0.14); g.stroke()
  g.fillStyle = '#2a1804'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText(label, cx, y + h / 2 + px * 0.06)
  // Little stars either side of the words
  g.font = `${px * 0.7}px ${BODY_FONT}`; spacing(g, 0)
  g.fillText('✦', x + px * 0.95, y + h / 2); g.fillText('✦', x + w - px * 0.95, y + h / 2)
  g.textBaseline = 'alphabetic'; g.textAlign = 'left'
  return h
}

/** The list's name in gold with a dark outline, one or two lines. Returns the height used. */
function nameText(g: G, name: string, x: number, y: number, width: number, size: number, align: CanvasTextAlign): number {
  g.font = `400 ${size}px ${NAME_FONT}`
  let lines = wrap(g, name, width, 2)
  let px = size
  while (lines.length > 1 && px > size * 0.7) { px -= 4; g.font = `400 ${px}px ${NAME_FONT}`; lines = wrap(g, name, width, 2) }
  const lh = px * 1.02
  g.textAlign = align; g.lineJoin = 'round'
  lines.forEach((ln, i) => {
    const by = y + px * 0.82 + i * lh
    g.save()
    g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 16; g.shadowOffsetY = 5
    g.strokeStyle = '#1a0f02'; g.lineWidth = px * 0.09; g.strokeText(ln, x, by)
    g.restore()
    g.fillStyle = goldGradient(g, by - px * 0.75, by + px * 0.1); g.fillText(ln, x, by)
  })
  g.textAlign = 'left'
  return px * 0.95 + (lines.length - 1) * lh
}

/** Stats in a row: big numbers, small gold labels, thin gold rules between. Returns the row's width. */
function statsRow(g: G, stats: ShareStat[], x: number, y: number, size: number, measureOnly = false): number {
  let sx = x
  stats.slice(0, 3).forEach((st, i) => {
    if (i) { if (!measureOnly) { g.fillStyle = 'rgba(242,182,90,.5)'; g.fillRect(sx, y - size * 0.82, 2, size * 1.35) } sx += size * 0.5 }
    const [num, of] = st.value.split('/')
    g.font = `400 ${size}px ${NUM_FONT}`
    if (!measureOnly) { g.fillStyle = CREAM; g.fillText(num, sx, y) }
    let w = g.measureText(num).width
    if (of) {
      g.font = `400 ${size * 0.56}px ${NUM_FONT}`
      if (!measureOnly) { g.fillStyle = 'rgba(255,248,232,.6)'; g.fillText('/' + of, sx + w + 2, y) }
      w += 2 + g.measureText('/' + of).width
    }
    g.font = `700 ${Math.round(size * 0.28)}px ${BODY_FONT}`; spacing(g, 2)
    if (!measureOnly) { g.fillStyle = GOLD_LIGHT; g.fillText(st.label.toUpperCase(), sx, y + size * 0.52) }
    w = Math.max(w, g.measureText(st.label.toUpperCase()).width)
    spacing(g, 0)
    sx += w + size * 0.5
  })
  return sx - x - size * 0.5
}

/** One card, with a gold edge and its copies on a red tag. */
function card(g: G, c: ShareCard, img: HTMLImageElement | null, cx: number, cy: number, cw: number, ch: number, rot: number) {
  const r = cw * 0.06
  g.save()
  g.translate(cx, cy); g.rotate(rot); g.translate(-cw / 2, -ch / 2)
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = cw * 0.12; g.shadowOffsetY = cw * 0.04
  roundRect(g, -4, -4, cw + 8, ch + 8, r + 3); g.fillStyle = goldGradient(g, 0, ch); g.fill()
  g.shadowColor = 'transparent'
  g.save(); roundRect(g, 0, 0, cw, ch, r); g.clip()
  g.fillStyle = '#f5eedc'; g.fillRect(0, 0, cw, ch)
  if (img) {
    // Fill the card without stretching: crop the picture's longer side to the card's 5:7 shape.
    const ir = img.naturalWidth / img.naturalHeight, cr = cw / ch
    const sw = ir > cr ? img.naturalHeight * cr : img.naturalWidth, sh = ir > cr ? img.naturalHeight : img.naturalWidth / cr
    g.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, cw, ch)
  }
  else {
    g.fillStyle = '#2a1d10'; g.textAlign = 'center'
    g.font = `400 ${cw * 0.15}px ${NUM_FONT}`; g.fillText(fit(g, c.cardNumber, cw - 24), cw / 2, ch / 2 - 10)
    g.font = `500 ${cw * 0.075}px ${BODY_FONT}`; g.fillText(fit(g, c.variant, cw - 24), cw / 2, ch / 2 + cw * 0.1)
  }
  // A soft shine across the top corner
  const shine = g.createLinearGradient(0, 0, cw, ch)
  shine.addColorStop(0, 'rgba(255,255,255,.22)'); shine.addColorStop(0.35, 'rgba(255,255,255,0)')
  g.fillStyle = shine; g.fillRect(0, 0, cw, ch)
  g.restore()
  g.textAlign = 'center'
  const fs = Math.round(cw * 0.075)
  g.font = `700 ${fs}px ${BODY_FONT}`
  const bw = g.measureText(c.copies).width + fs * 1.3, bh = fs * 1.8
  g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 8
  roundRect(g, cw / 2 - bw / 2, ch - bh * 0.55, bw, bh, bh / 2); g.fillStyle = '#b3261e'; g.fill()
  g.shadowColor = 'transparent'
  g.strokeStyle = GOLD_LIGHT; g.lineWidth = 2; g.stroke()
  g.fillStyle = '#fff'; g.fillText(c.copies, cw / 2, ch - bh * 0.55 + bh * 0.68)
  g.restore()
}

/** Up to three cards fanned around (cx, cy), the rarest in the middle and in front. */
function fan(g: G, cards: ShareCard[], imgs: (HTMLImageElement | null)[], cx: number, cy: number, ch: number, spread: number) {
  const cw = Math.round(ch * 5 / 7)
  const n = Math.min(cards.length, 3)
  const slots = n === 1 ? [{ dx: 0, dy: 0, r: 0 }]
    : n === 2 ? [{ dx: -spread * 0.55, dy: 0, r: -0.06 }, { dx: spread * 0.55, dy: 0, r: 0.06 }]
    : [{ dx: 0, dy: -ch * 0.06, r: 0 }, { dx: -spread, dy: ch * 0.03, r: -0.09 }, { dx: spread, dy: ch * 0.03, r: 0.09 }]
  const order = n === 3 ? [1, 2, 0] : [...Array(n).keys()]
  for (const i of order) card(g, cards[i], imgs[i], cx + slots[i].dx, cy + slots[i].dy, cw, ch, slots[i].r)
  return cw
}

/** Gold ribbon: "★ MY 3 RAREST ★". */
function ribbon(g: G, text: string, cx: number, y: number, size: number) {
  g.font = `400 ${size}px ${NUM_FONT}`; spacing(g, 1.5); g.textAlign = 'center'
  const label = '★  ' + text + '  ★'
  const tw = g.measureText(label).width, h = size * 1.6, rw = tw + size * 1.6, t = size * 0.6
  g.fillStyle = '#c8892c'
  for (const side of [-1, 1]) {
    const ex = cx + side * rw / 2
    g.beginPath(); g.moveTo(ex - side * t, y + h * 0.15); g.lineTo(ex + side * t, y + h * 0.15); g.lineTo(ex + side * t * 0.4, y + h * 0.6)
    g.lineTo(ex + side * t, y + h * 1.05); g.lineTo(ex - side * t, y + h * 1.05); g.closePath(); g.fill()
  }
  g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 12; g.shadowOffsetY = 4
  roundRect(g, cx - rw / 2, y, rw, h, size * 0.25); g.fillStyle = goldGradient(g, y, y + h); g.fill()
  g.restore()
  g.fillStyle = '#1a1206'; g.fillText(label, cx + 0.75, y + h * 0.72)
  spacing(g, 0); g.textAlign = 'left'
}

/** Red sash across the top right corner. */
function giveawaySash(g: G, W: number, size: number) {
  g.save()
  g.translate(W - size * 2.4, size * 2.4); g.rotate(Math.PI / 4)
  const w = size * 9, h = size * 1.5
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 14; g.shadowOffsetY = 4
  const red = g.createLinearGradient(0, -h / 2, 0, h / 2)
  red.addColorStop(0, '#e2382c'); red.addColorStop(1, '#9e1b14')
  g.fillStyle = red; g.fillRect(-w / 2, -h / 2, w, h)
  g.shadowColor = 'transparent'
  g.fillStyle = GOLD_LIGHT; g.fillRect(-w / 2, -h / 2 + 4, w, 2); g.fillRect(-w / 2, h / 2 - 6, w, 2)
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `400 ${size}px ${NUM_FONT}`; spacing(g, size * 0.12)
  g.fillText('GIVEAWAY', 0, 2)
  g.restore(); spacing(g, 0)
}

function logo(g: G, x: number, y: number, size: number, align: 'left' | 'center') {
  g.font = `400 ${size}px ${NAME_FONT}`
  const textW = g.measureText('OPGrails').width, wr = size * 0.6
  const total = wr * 2 + size * 0.3 + textW
  const left = align === 'center' ? x - total / 2 : x
  wheel(g, left + wr, y - size * 0.32, wr)
  const tx = left + wr * 2 + size * 0.3
  g.fillStyle = GOLD; g.fillText('OP', tx, y)
  g.fillStyle = CREAM; g.fillText('Grails', tx + g.measureText('OP').width, y)
}

function kicker(g: G, text: string, x: number, y: number, size: number, align: CanvasTextAlign) {
  g.font = `800 ${size}px ${KICKER_FONT}`; spacing(g, size * 0.3); g.fillStyle = GOLD_LIGHT; g.textAlign = align
  g.fillText(text, x, y); spacing(g, 0); g.textAlign = 'left'
}

function ribbonText(label: ShareOptions['label'], n: number) {
  return label === 'rarest' ? (n === 1 ? 'MY RAREST CARD' : `MY ${n} RAREST`) : (n === 1 ? 'MOST WANTED' : `MY ${n} MOST WANTED`)
}

const ENTER = 'Like · Follow · Tag a friend to enter'

/** Returns a PNG of the picture, or null where the browser can't draw or export it. */
export async function shareImage(o: ShareOptions): Promise<Blob | null> {
  const [W, H] = SHARE_SIZE[o.format]
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const g = canvas.getContext('2d') as G | null
  if (!g) return null
  const [, imgs] = await Promise.all([loadFonts(), Promise.all(o.cards.slice(0, 3).map(c => c.img ? loadImage(c.img) : Promise.resolve(null)))])
  const cards = o.cards.slice(0, 3)
  const n = cards.length

  if (o.format === 'wide') {
    background(g, W, H, 850, 290, 380)
    const left = 64, colW = 450
    kicker(g, 'ONE PIECE PRIZE CARDS', left, 84, 17, 'left')
    let y = 108
    if (o.badge) {
      // Plaque centred on the text column, kept inside it
      g.font = `900 24px ${TITLE_FONT}`
      y += plaque(g, o.badge, left + colW / 2 - 14, y, colW - 30, 24) + 22
    } else y += 12
    y += nameText(g, o.name, left, y, colW, 66, 'left') + 86
    statsRow(g, o.stats, left, y, 52)
    if (o.giveaway) { g.font = `600 18px ${BODY_FONT}`; g.fillStyle = CREAM; g.fillText(ENTER, left, H - 118) }
    logo(g, left, H - 54, 42, 'left')
    g.font = `600 15px ${BODY_FONT}`; g.fillStyle = 'rgba(255,248,232,.6)'; g.textAlign = 'right'; g.fillText('opgrails.com', W - 52, H - 44); g.textAlign = 'left'
    const ch = 380
    fan(g, cards, imgs, 850, 270, ch, 175)
    if (n) ribbon(g, ribbonText(o.label, n), 850, H - 140, 28)
  } else {
    const story = o.format === 'story'
    const cx = W / 2
    // Vertical flow: logo, kicker, plaque, name, cards, ribbon, stats, footer
    const ch = story ? 620 : 480
    const top = story ? 170 : 96
    const cardsY = story ? 980 : 700
    background(g, W, H, cx, cardsY, story ? 560 : 470)
    logo(g, cx, top, story ? 64 : 52, 'center')
    kicker(g, 'ONE PIECE PRIZE CARDS', cx, top + (story ? 70 : 52), story ? 24 : 20, 'center')
    let y = top + (story ? 116 : 84)
    if (o.badge) y += plaque(g, o.badge, cx, y, W - 220, story ? 38 : 32) + (story ? 30 : 20)
    nameText(g, o.name, cx, y, W - 140, story ? 104 : 86, 'center')
    fan(g, cards, imgs, cx, cardsY, ch, story ? 255 : 215)
    const ribbonY = cardsY + ch / 2 + (story ? 70 : 52)
    if (n) ribbon(g, ribbonText(o.label, n), cx, ribbonY, story ? 40 : 32)
    const statSize = story ? 76 : 60
    const sw = statsRow(g, o.stats, 0, 0, statSize, true)
    statsRow(g, o.stats, cx - sw / 2, ribbonY + (story ? 200 : 140), statSize)
    if (o.giveaway) {
      g.font = `600 ${story ? 32 : 26}px ${BODY_FONT}`; g.fillStyle = CREAM; g.textAlign = 'center'
      g.fillText(ENTER, cx, H - (story ? 140 : 100)); g.textAlign = 'left'
    }
    g.font = `600 ${story ? 24 : 20}px ${BODY_FONT}`; g.fillStyle = 'rgba(255,248,232,.65)'; g.textAlign = 'center'; spacing(g, 2)
    g.fillText('opgrails.com', cx, H - (story ? 80 : 54)); g.textAlign = 'left'; spacing(g, 0)
  }
  if (o.giveaway) giveawaySash(g, W, o.format === 'story' ? 40 : o.format === 'portrait' ? 34 : 28)
  try { return await new Promise<Blob | null>(res => canvas.toBlob(res, 'image/png')) } catch { return null }
}
