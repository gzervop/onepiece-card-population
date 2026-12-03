// Reads printing ids and image URLs out of src/data/printings.ts (without compiling it).
import { readFileSync } from 'node:fs'
export function printingImages() {
  const src = readFileSync('src/data/printings.ts', 'utf8')
  const consts = {}
  const resolve = expr => expr.trim().replace(/,$/, '').split('+').map(s => s.trim())
    .map(s => s.startsWith("'") ? s.slice(1, -1) : consts[s] ?? '').join('')
  for (const m of src.matchAll(/^const (\w+) = ((?:\w+ \+ )?'[^']*')\s*$/gm)) consts[m[1]] = resolve(m[2])
  const out = []
  for (const m of src.matchAll(/id: '([^']+)'[\s\S]*?imageUrl: ([^}\n]+)/g)) out.push({ id: m[1], url: resolve(m[2]) })
  for (const m of src.matchAll(/alt\('([^']+)',[^\n]*?, ((?:\w+ \+ )?'[^']+')(?:, '[^']+')?\),?\s*$/gm)) out.push({ id: m[1], url: resolve(m[2]) })
  return out
}
