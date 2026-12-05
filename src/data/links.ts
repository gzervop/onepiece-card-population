// Direct marketplace pages for cards we could match with confidence.
// tcgplayer: TCGplayer product id (from the tcgcsv.com daily export of TCGplayer's catalog).
// cardmarket: path after /en/OnePiece/Products/Singles/.
// Cards not listed here fall back to a search.
export const marketLinks: Record<string, { tcgplayer?: number; cardmarket?: string }> = {
  'ST01-001_serial': { tcgplayer: 451393 },
  'ST01-006_tc23': { tcgplayer: 455815, cardmarket: 'Special-Tournaments-Promos/Tony-TonyChopper-ST01-006-V1' },
  'ST01-013_tc23': { tcgplayer: 455816 },
  'P-001_spr22': { tcgplayer: 450301 },
  'OP02-035_OR23F': { tcgplayer: 482219 }, 'OP02-035_OR23C': { tcgplayer: 482220 },
  'OP02-098_OR23F': { tcgplayer: 482222 }, 'OP02-098_OR23C': { tcgplayer: 482223 },
  'ST01-004_OR23F': { tcgplayer: 482225 }, 'ST01-004_OR23C': { tcgplayer: 482226 },
  'ST03-014_OR23F': { tcgplayer: 482228 }, 'ST03-014_OR23C': { tcgplayer: 482229 },
  'ST04-008_OR23F': { tcgplayer: 482231 }, 'ST04-008_OR23C': { tcgplayer: 482232 },
  'ST07-008_OR23F': { tcgplayer: 482234 }, 'ST07-008_OR23C': { tcgplayer: 482235 },
}
