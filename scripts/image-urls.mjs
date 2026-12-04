// Loads printing ids and image URLs from src/data/printings.ts.
// Node 22 runs the TypeScript file directly with --experimental-strip-types.
import { pathToFileURL } from 'node:url'
export async function printingImages() {
  const { printings } = await import(pathToFileURL('src/data/printings.ts').href)
  return printings.map(p => ({ id: p.id, url: p.imageUrl }))
}
