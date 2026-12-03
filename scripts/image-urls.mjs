// Reads printing ids and image URLs out of src/data/printings.ts (without compiling it).
import { readFileSync } from 'node:fs'
export function printingImages() {
  const src = readFileSync('src/data/printings.ts', 'utf8')
  const consts = Object.fromEntries([...src.matchAll(/const (\w+) = '([^']+)'/g)].map(m => [m[1], m[2]]))
  const resolve = expr => expr.trim().replace(/,$/, '').split('+').map(s => s.trim()).map(s => s.startsWith("'") ? s.slice(1, -1) : consts[s] ?? '').join('')
  const out = []
  for (const m of src.matchAll(/id: '([^']+)'[\s\S]*?imageUrl: ([^}\n]+)/g)) out.push({ id: m[1], url: resolve(m[2]) })
  for (const m of src.matchAll(/alt\('([^']+)',[^\n]*?, ((?:NEWS|PRIZE) \+ '[^']+')/g)) out.push({ id: m[1], url: resolve(m[2]) })
  return out
}
