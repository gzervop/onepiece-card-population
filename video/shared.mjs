// Fonts, logo and sizes shared by the daily video and the intro video.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const here = import.meta.dirname
export const W = 1080, H = 1920
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const font = f => `data:font/woff2;base64,${readFileSync(join(here, 'node_modules/@fontsource', f)).toString('base64')}`
export const FONTS = `
@font-face{font-family:Anton;src:url(${font('anton/files/anton-latin-400-normal.woff2')})}
@font-face{font-family:Pirata;src:url(${font('pirata-one/files/pirata-one-latin-400-normal.woff2')})}
@font-face{font-family:Inter;font-weight:600;src:url(${font('inter/files/inter-latin-600-normal.woff2')})}
@font-face{font-family:Inter;font-weight:800;src:url(${font('inter/files/inter-latin-800-normal.woff2')})}`

export const WHEEL = `<svg viewBox="0 0 100 100"><g fill="none" stroke="#e8b43c" stroke-width="7" stroke-linecap="round"><circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="9"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(r => `<line x1="50" y1="41" x2="50" y2="6" transform="rotate(${r} 50 50)"/>`).join('')}</g></svg>`

