// Draws a 1200×630 share picture of a list's three rarest cards, for the phone share sheet
// and for download. The grid thumbnails are served from this site, so the canvas can be exported.

export interface ShareStat { value: string; label: string }
export interface ShareCard { name: string; cardNumber: string; variant: string; copies: string; img: string | null }

const W = 1200, H = 630

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise(res => {
    const i = new Image()
    i.crossOrigin = 'anonymous'
    i.onload = () => res(i)
    i.onerror = () => res(null)
    i.src = src
  })
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath()
}

function fit(g: CanvasRenderingContext2D, text: string, max: number): string {
  if (g.measureText(text).width <= max) return text
  let t = text
  while (t.length > 1 && g.measureText(t + '…').width > max) t = t.slice(0, -1)
  return t + '…'
}

/** The OPGrails ship's wheel, as on the site's header. */
function wheel(g: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  g.save(); g.translate(cx, cy); g.strokeStyle = g.fillStyle = '#f2b65a'; g.lineWidth = r * 0.1; g.lineCap = 'round'
  g.beginPath(); g.arc(0, 0, r * 0.6, 0, Math.PI * 2); g.stroke()
  g.beginPath(); g.arc(0, 0, r * 0.18, 0, Math.PI * 2); g.stroke()
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, s = Math.sin(a), c = -Math.cos(a)
    g.beginPath(); g.moveTo(s * r * 0.18, c * r * 0.18); g.lineTo(s * r * 0.92, c * r * 0.92); g.stroke()
    g.beginPath(); g.arc(s * r * 0.92, c * r * 0.92, r * 0.1, 0, Math.PI * 2); g.fill()
  }
  g.restore()
}

/** Returns a PNG of the picture, or null where the browser can't draw or export it. */
export async function shareImage(title: string, stats: ShareStat[], label: 'rarest' | 'wanted', cards: ShareCard[]): Promise<Blob | null> {
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const g = canvas.getContext('2d')
  if (!g) return null
  try { await document.fonts?.ready } catch { /* fonts unavailable */ }
  const bg = g.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#0d2a4a'); bg.addColorStop(1, '#173f66')
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  // Gold frame and wave
  g.strokeStyle = 'rgba(242,182,90,.55)'; g.lineWidth = 4; roundRect(g, 14, 14, W - 28, H - 28, 22); g.stroke()
  g.fillStyle = 'rgba(47,127,181,.35)'
  g.beginPath(); g.moveTo(0, H - 70)
  for (let x = 0; x <= W; x += 40) g.lineTo(x, H - 70 + Math.sin(x / 90) * 12)
  g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill()

  // Text, left
  const left = 56
  g.fillStyle = '#ffd98a'; g.font = '600 22px Inter, system-ui, sans-serif'
  g.fillText('ONE PIECE PRIZE CARDS', left, 78)
  g.fillStyle = '#fff8e8'; g.font = "400 64px 'Pirata One', Georgia, serif"
  const lines: string[] = []
  for (const word of title.split(' ')) {
    const last = lines[lines.length - 1]
    if (last !== undefined && g.measureText(last + ' ' + word).width < 420) lines[lines.length - 1] = last + ' ' + word
    else lines.push(word)
  }
  lines.slice(0, 3).forEach((ln, i) => g.fillText(fit(g, ln, 440), left, 160 + i * 66))
  // Stats: big numbers with small gold labels, split by thin gold rules
  let sx = left
  const sy = 160 + Math.min(lines.length, 3) * 66 + 50
  stats.slice(0, 3).forEach((st, i) => {
    if (i) { g.fillStyle = 'rgba(242,182,90,.45)'; g.fillRect(sx, sy - 44, 2, 72); sx += 26 }
    g.font = "400 54px Anton, Impact, sans-serif"
    const [num, of] = st.value.split('/')
    g.fillStyle = '#fff8e8'; g.fillText(num, sx, sy)
    let w = g.measureText(num).width
    if (of) { g.font = "400 30px Anton, Impact, sans-serif"; g.fillStyle = 'rgba(255,248,232,.6)'; g.fillText('/' + of, sx + w + 2, sy); w += 2 + g.measureText('/' + of).width }
    g.font = '700 15px Inter, system-ui, sans-serif'; g.fillStyle = '#ffd98a'
    if ('letterSpacing' in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '2px'
    g.fillText(st.label.toUpperCase(), sx, sy + 28)
    w = Math.max(w, g.measureText(st.label.toUpperCase()).width)
    if ('letterSpacing' in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px'
    sx += w + 26
  })
  // Logo, bottom left
  wheel(g, left + 24, H - 62, 26)
  g.font = "400 44px 'Pirata One', Georgia, serif"
  g.fillStyle = '#f2b65a'; g.fillText('OP', left + 62, H - 46)
  g.fillStyle = '#fff8e8'; g.fillText('Grails', left + 62 + g.measureText('OP').width, H - 46)

  // Three cards, right, fanned
  const imgs = await Promise.all(cards.slice(0, 3).map(c => c.img ? loadImage(c.img) : Promise.resolve(null)))
  const ch = 400, cw = Math.round(ch * 5 / 7)
  const slots = [{ x: 560, y: 96, r: -0.07 }, { x: 900, y: 96, r: 0.07 }, { x: 730, y: 68, r: 0 }]
  const order = cards.length >= 3 ? [1, 2, 0] : cards.map((_, i) => i)
  for (const i of order) {
    const c = cards[i]; if (!c) continue
    const s = cards.length === 1 ? { x: 730, y: 68, r: 0 } : cards.length === 2 ? [{ x: 610, y: 86, r: -0.05 }, { x: 850, y: 86, r: 0.05 }][i] : slots[[2, 0, 1][i]]
    g.save()
    g.translate(s.x + cw / 2, s.y + ch / 2); g.rotate(s.r); g.translate(-cw / 2, -ch / 2)
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 28; g.shadowOffsetY = 10
    roundRect(g, 0, 0, cw, ch, 16); g.fillStyle = '#f5eedc'; g.fill()
    g.shadowColor = 'transparent'
    const img = imgs[i]
    g.save(); roundRect(g, 0, 0, cw, ch, 16); g.clip()
    if (img) g.drawImage(img, 0, 0, cw, ch)
    else {
      g.fillStyle = '#2a1d10'; g.textAlign = 'center'
      g.font = "400 44px Anton, Impact, sans-serif"; g.fillText(fit(g, c.cardNumber, cw - 24), cw / 2, ch / 2 - 10)
      g.font = '500 22px Inter, system-ui, sans-serif'; g.fillText(fit(g, c.variant, cw - 24), cw / 2, ch / 2 + 28)
    }
    g.restore()
    // Copies badge
    g.textAlign = 'center'; g.font = '700 22px Inter, system-ui, sans-serif'
    const label = c.copies
    const bw = g.measureText(label).width + 28
    roundRect(g, cw / 2 - bw / 2, ch - 22, bw, 40, 20); g.fillStyle = '#b3261e'; g.fill()
    g.fillStyle = '#fff'; g.fillText(label, cw / 2, ch + 6)
    g.restore()
  }
  // Ribbon under the cards: "My 3 rarest"
  const n = Math.min(cards.length, 3)
  if (n) {
    const text = label === 'rarest' ? (n === 1 ? 'MY RAREST CARD' : `MY ${n} RAREST`) : (n === 1 ? 'MOST WANTED' : `MY ${n} MOST WANTED`)
    g.font = "400 30px Anton, Impact, sans-serif"; g.textAlign = 'center'
    const tw = g.measureText(text).width, cx = 730 + cw / 2, y = H - 86, rw = tw + 90
    g.fillStyle = '#f2b65a'
    g.beginPath(); g.moveTo(cx - rw / 2 - 18, y); g.lineTo(cx - rw / 2, y + 22); g.lineTo(cx - rw / 2 - 18, y + 44); g.lineTo(cx - rw / 2 + 10, y + 44); g.lineTo(cx - rw / 2 + 10, y); g.closePath(); g.fill()
    g.beginPath(); g.moveTo(cx + rw / 2 + 18, y); g.lineTo(cx + rw / 2, y + 22); g.lineTo(cx + rw / 2 + 18, y + 44); g.lineTo(cx + rw / 2 - 10, y + 44); g.lineTo(cx + rw / 2 - 10, y); g.closePath(); g.fill()
    roundRect(g, cx - rw / 2 + 4, y - 4, rw - 8, 52, 8); g.fillStyle = '#ffd98a'; g.fill()
    g.fillStyle = '#1a1206'; g.fillText('★  ' + text + '  ★', cx, y + 34)
  }
  g.textAlign = 'left'
  try { return await new Promise<Blob | null>(res => canvas.toBlob(res, 'image/png')) } catch { return null }
}
