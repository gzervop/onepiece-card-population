import type { Printing } from '../data/types'

/** Lowercase words joined by dashes, e.g. "Monkey.D.Luffy" -> "monkey-d-luffy". */
export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

/**
 * The card page address, e.g. "op15-092-monkey-d-luffy-alt-art-tc-aug26".
 * Built from the card number, name, variant and the rest of the printing id, so it is
 * readable and stays the same when other printings are added. Changing this breaks shared links.
 */
export function cardSlug(p: Pick<Printing, 'id' | 'cardNumber' | 'name' | 'variant'>): string {
  const rest = p.id.startsWith(p.cardNumber) ? p.id.slice(p.cardNumber.length) : p.id
  const variant = p.variant === 'Base' ? '' : p.variant
  return slugify(`${p.cardNumber} ${p.name} ${variant} ${rest}`)
}
