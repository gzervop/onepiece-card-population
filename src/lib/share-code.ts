// Shared by the app and the build (kept free of React so the build scripts can import it).
export const COLLECTION_PATH = 'collection/'
export const WISHLIST_PATH = 'wishlist/'

/** A short, stable code for a card id (5 base-36 characters), used in share links. The build checks they are unique. */
export function cardCode(id: string): string {
  let h = 0x811c9dc5
  for (const ch of id) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0 }
  return (h % 36 ** 5).toString(36).padStart(5, '0')
}

