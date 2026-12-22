import type { Color, Printing } from './types'
import { packPrintings } from './packs.ts'
import { mangaPrintings } from './manga.ts'
import { spPrintings } from './sp.ts'
import { artists } from './artists.ts'

// Image URLs are the official ones from en.onepiece-cardgame.com event pages.
const NEWS = 'https://en.onepiece-cardgame.com/onepiececg/bccard/en/news/'

export const printings: Printing[] = [
  // Treasure Cup August 2026
  { id: 'OP15-092_tc-aug26', cardNumber: 'OP15-092', name: 'Monkey.D.Luffy', variant: 'Alt art', category: 'Character', colors: ['Black'],
    description: 'Treasure Cup August 2026 Top 64 Alt-Art', imageUrl: NEWS + '2026/07/23/285gw4MO9yppHNLs/batch_OP15-092.webp' },
  { id: 'OP15-113_tc-aug26', cardNumber: 'OP15-113', name: 'Roronoa Zoro', variant: 'Alt art', category: 'Character', colors: ['Yellow'],
    description: 'Treasure Cup August 2026 Top 16 Alt-Art', imageUrl: NEWS + '2026/07/23/7f5eVjASQFjzq9RN/batch_OP15-113.webp' },
  { id: 'OP16-032_tc-aug26', cardNumber: 'OP16-032', name: 'Boa Hancock', variant: 'Alt art', category: 'Character',
    description: 'Treasure Cup August 2026 Top 8 Alt-Art', imageUrl: NEWS + '2026/07/23/IRmCOxPV6sGCSoA0/batch_OP16-032.webp' },
  { id: 'OP12-020_serial', cardNumber: 'OP12-020', name: 'Roronoa Zoro', variant: 'Serial number', category: 'Character',
    description: 'Serial Number Card, each copy has a unique number', imageUrl: NEWS + '2026/07/23/qxAbFMtTzOEr703p/OP12_020.webp' },

  // Treasure Cup December 2026
  { id: 'OP16-015_tc-dec26', cardNumber: 'OP16-015', name: 'Monkey.D.Luffy', variant: 'Alt art', category: 'Character',
    description: 'Treasure Cup December 2026 Top 64 Alt-Art', imageUrl: NEWS + '2026/11/09/fpqG0kH5vw8R1kQW/batch_OP16-015_haku.webp' },
  { id: 'OP17-027_tc-dec26', cardNumber: 'OP17-027', name: 'Benn.Beckman', variant: 'Alt art', category: 'Character',
    description: 'Treasure Cup December 2026 Top 16 Alt-Art', imageUrl: NEWS + '2026/11/09/TioybwJK1uUOV7Ei/batch_OP17-027_haku.webp' },
  { id: 'ST32-003_tc-dec26', cardNumber: 'ST32-003', name: 'Dracule Mihawk', variant: 'Alt art', category: 'Character',
    description: 'Treasure Cup December 2026 Top 8 Alt-Art', imageUrl: NEWS + '2026/11/09/mgeTRZStQLK1FcNA/batch_ST32-003_haku.webp' },

  // Regionals Season 2 (26-27)
  { id: 'OP15-108_rs2', cardNumber: 'OP15-108', name: 'Nami', variant: 'Alt art', category: 'Character', colors: ['Yellow'],
    description: 'CS26-27 Regionals Season 2 Top 64', imageUrl: NEWS + '2026/07/23/uraZlqfVhvhGwRpx/batch_OP15-108.webp' },
  { id: 'OP15-109_rs2', cardNumber: 'OP15-109', name: 'Nico Robin', variant: 'Alt art', category: 'Character', colors: ['Yellow'],
    description: 'CS26-27 Regionals Season 2 Top 16', imageUrl: NEWS + '2026/07/17/tsITr06WB2Y6UyAh/OP15-109%20SAMPLE.webp' },
  { id: 'OP15-119_rs2', cardNumber: 'OP15-119', name: 'Monkey.D.Luffy', variant: 'Alt art', category: 'Character', colors: ['Yellow'],
    description: 'CS26-27 Regionals Season 2 Top 8', imageUrl: NEWS + '2026/07/17/EHY2Ucqu06qxumfH/OP15-119%20SAMPLE.webp' },
  { id: 'EB04-061_serial', cardNumber: 'EB04-061', name: 'Monkey.D.Luffy', variant: 'Serial number', category: 'Character',
    description: 'Serial Number Card, each copy has a unique number', imageUrl: NEWS + '2026/07/18/eO5vb6MhwXIIZaL0/EB04-061.webp' },
  { id: 'OP07-015_F', cardNumber: 'OP07-015', name: 'Monkey.D.Dragon', variant: 'Finalist', category: 'Character', colors: ['Red'],
    description: 'Regionals Finalist Card Set 26-27 Vol.2', imageUrl: NEWS + '2026/08/03/vYlPekNJFp1PzThR/batch_OP07-015_F.webp' },
  { id: 'OP08-047_F', cardNumber: 'OP08-047', name: 'Jozu', variant: 'Finalist', category: 'Character', colors: ['Blue'],
    description: 'Regionals Finalist Card Set 26-27 Vol.2', imageUrl: NEWS + '2026/08/03/NOPHM17VJpq69MSQ/batch_OP08-047_F.webp' },
  { id: 'OP14-026_F', cardNumber: 'OP14-026', name: 'Kouzuki Oden', variant: 'Finalist', category: 'Character', colors: ['Green'],
    description: 'Regionals Finalist Card Set 26-27 Vol.2', imageUrl: NEWS + '2026/08/03/XImiHmEUwrIrx10J/batch_OP14-026_F.webp' },
  { id: 'OP14-107_F', cardNumber: 'OP14-107', name: 'Shakuyaku', variant: 'Finalist', category: 'Character', colors: ['Yellow'],
    description: 'Regionals Finalist Card Set 26-27 Vol.2', imageUrl: NEWS + '2026/08/03/lovSeJoaZo8w6M9g/batch_OP14-107_F.webp' },
  { id: 'OP07-015_C', cardNumber: 'OP07-015', name: 'Monkey.D.Dragon', variant: 'Champion', category: 'Character', colors: ['Red'],
    description: 'Regionals Champion Card Set 26-27 Vol.2', imageUrl: NEWS + '2026/08/03/hYP7OQVI10w2lNol/batch_OP07-015_C.webp' },
  { id: 'OP08-047_C', cardNumber: 'OP08-047', name: 'Jozu', variant: 'Champion', category: 'Character', colors: ['Blue'],
    description: 'Regionals Champion Card Set 26-27 Vol.2', imageUrl: NEWS + '2026/08/03/Bl516wy7lhEz6fVr/batch_OP08-047_C.webp' },
  { id: 'OP14-026_C', cardNumber: 'OP14-026', name: 'Kouzuki Oden', variant: 'Champion', category: 'Character', colors: ['Green'],
    description: 'Regionals Champion Card Set 26-27 Vol.2', imageUrl: NEWS + '2026/08/03/VxgHTIJmIqmlN6kg/batch_OP14-026_C.webp' },
  { id: 'OP14-107_C', cardNumber: 'OP14-107', name: 'Shakuyaku', variant: 'Champion', category: 'Character', colors: ['Yellow'],
    description: 'Regionals Champion Card Set 26-27 Vol.2', imageUrl: NEWS + '2026/08/03/pFK4xN8UIJcsZCaa/batch_OP14-107_C.webp' },

  // OP-18 release store tournament
  { id: 'P-161', cardNumber: 'P-161', name: 'Monkey.D.Luffy', variant: 'Promo',
    description: '4th Anniversary Promo Card (participation)', imageUrl: 'https://en.onepiece-cardgame.com/onepiececg/bccard/en/news/2026/10/23/nBqhSe1SrvgNMeNV/batch_P-161.webp' },
  { id: 'P-161_win', cardNumber: 'P-161', name: 'Monkey.D.Luffy', variant: 'Winner promo',
    description: 'Silver foil + gold stamp winner version', imageUrl: 'https://en.onepiece-cardgame.com/onepiececg/bccard/en/news/2026/10/23/wUl9RkNJbK2CJ9hm/batch_P-161_win.webp' },
]

// ---- Past events (from the official past events archive) ----
const PRIZE = 'https://en.onepiece-cardgame.com/images/prize/'
const alt = (id: string, cardNumber: string, name: string, description: string, imageUrl: string, variant: Printing['variant'] = 'Alt art'): Printing =>
  ({ id, cardNumber, name, variant, category: 'Character', description, imageUrl })

printings.push(
  // Treasure Cup November 2025
  alt('OP12-015_tc-nov25', 'OP12-015', 'Monkey.D.Luffy', 'Treasure Cup November 2025 Top 64 Alt-Art', PRIZE + 'OP12-015.png'),
  alt('OP12-031_tc-nov25', 'OP12-031', 'Tashigi', 'Treasure Cup November 2025 Top 16 Alt-Art', PRIZE + 'OP12-031.png'),
  alt('OP10-005_tc-nov25', 'OP10-005', 'Sanji', 'Treasure Cup November 2025 Top 8 Alt-Art', PRIZE + 'OP10-005.png'),
  // Treasure Cup March 2026
  alt('OP13-016_tc-mar26', 'OP13-016', 'Monkey.D.Garp', 'Treasure Cup March 2026 Top 64 Alt-Art', PRIZE + 'OP13-016.png'),
  alt('OP13-119_tc-mar26', 'OP13-119', 'Portgas.D.Ace', 'Treasure Cup March 2026 Top 16 Alt-Art', PRIZE + 'OP13-119.png'),
  alt('OP13-118_tc-mar26', 'OP13-118', 'Monkey.D.Luffy', 'Treasure Cup March 2026 Top 8 Alt-Art', PRIZE + 'OP13-118.png'),
  // Treasure Cup May 2026
  alt('OP14-031_tc-may26', 'OP14-031', 'Nami', 'Treasure Cup May 2026 Top 64 Alt-Art', NEWS + '2026/03/18/BfyUo7kb8KlS3Pa0/OP14-031.webp'),
  alt('OP13-108_tc-may26', 'OP13-108', 'Jewelry Bonney', 'Treasure Cup May 2026 Top 16 Alt-Art', NEWS + '2026/03/18/CYCf70wVRBO4lh87/OP13-108.webp'),
  alt('OP15-060_tc-may26', 'OP15-060', 'Enel', 'Treasure Cup May 2026 Top 8 Alt-Art', NEWS + '2026/03/18/om17hyCYMUQEAkMF/OP15-060.webp'),
  // Regionals Season 2 (25-26)
  alt('OP09-013_rs2-25', 'OP09-013', 'Yasopp', 'CS25-26 Offline Regionals Season 2 Top 64', PRIZE + 'OP09-013.png'),
  alt('OP09-009_rs2-25', 'OP09-009', 'Benn.Beckman', 'CS25-26 Offline Regionals Season 2 Top 16', PRIZE + 'OP09-009.png'),
  alt('OP09-004_rs2-25', 'OP09-004', 'Shanks', 'CS25-26 Offline Regionals Season 2 Top 8', PRIZE + 'OP09-004.png'),
  alt('OP07-119_serial', 'OP07-119', 'Portgas.D.Ace', 'Serial Number Card, each copy has a unique number', PRIZE + 'OP07-119.png?v2', 'Serial number'),
  // Regionals Season 1 (26-27)
  alt('OP14-112_rs1', 'OP14-112', 'Boa Hancock', 'CS26-27 Regionals Season 1 Top 64 Alt-Art', NEWS + '2026/03/23/pNtBzOhp6Sjlp71N/OP14-112.webp'),
  alt('OP14-120_rs1', 'OP14-120', 'Crocodile', 'CS26-27 Regionals Season 1 Top 16 Alt-Art', NEWS + '2026/03/23/ERKz0lkP7wxVm6kH/OP14-120.webp'),
  alt('OP14-119_rs1', 'OP14-119', 'Dracule Mihawk', 'CS26-27 Regionals Season 1 Top 8 Alt-Art', NEWS + '2026/03/23/3twWuqhgnuLSMuLh/OP14-119.webp'),
  alt('OP07-113_F1', 'OP07-113', 'Roronoa Zoro', 'Regionals Finalist Card Set 26-27 Vol.1', NEWS + '2026/03/23/yI4jN9tEuoWl29zl/01_1.webp', 'Finalist'),
  alt('OP12-071_F', 'OP12-071', 'Charlotte Pudding', 'Regionals Finalist Card Set 26-27 Vol.1', NEWS + '2026/03/23/ZTfNXue0B1t8T8n3/02_1.webp', 'Finalist'),
  alt('OP12-089_F', 'OP12-089', 'Hack', 'Regionals Finalist Card Set 26-27 Vol.1', NEWS + '2026/03/23/nC84yVqbpuFTqsvc/03_1.webp', 'Finalist'),
  alt('ST12-003_F', 'ST12-003', 'Dracule Mihawk', 'Regionals Finalist Card Set 26-27 Vol.1', NEWS + '2026/03/23/swM6g9kPMoWEnnwo/04_1.webp', 'Finalist'),
  alt('OP07-113_C1', 'OP07-113', 'Roronoa Zoro', 'Regionals Champion Card Set 26-27 Vol.1', NEWS + '2026/03/23/PiialOPYKgGKSov2/01_2.webp', 'Champion'),
  alt('OP12-071_C', 'OP12-071', 'Charlotte Pudding', 'Regionals Champion Card Set 26-27 Vol.1', NEWS + '2026/03/23/lRhz2xjS0jZ4Qsuy/02_2.webp', 'Champion'),
  alt('OP12-089_C', 'OP12-089', 'Hack', 'Regionals Champion Card Set 26-27 Vol.1', NEWS + '2026/03/23/xPFhIQ5SxPfhaJUb/03_2.webp', 'Champion'),
  alt('ST12-003_C', 'ST12-003', 'Dracule Mihawk', 'Regionals Champion Card Set 26-27 Vol.1', NEWS + '2026/03/23/Sxqpj0CQ93hVe2Qo/04_2.webp', 'Champion'),
  // Championship 25-26 Finals Season 2
  alt('ST21-015_1st', 'ST21-015', 'Roronoa Zoro', 'CS 25-26 1st Place Trophy Card', PRIZE + 'ST21-015_1st.png', 'Trophy'),
  alt('ST21-015_2nd', 'ST21-015', 'Roronoa Zoro', 'CS 25-26 2nd Place Trophy Card', PRIZE + 'ST21-015_2nd.png', 'Trophy'),
  alt('ST21-015_3rd', 'ST21-015', 'Roronoa Zoro', 'CS 25-26 3rd Place Trophy Card', PRIZE + 'ST21-015_3rd.png', 'Trophy'),
)

// Extra Grand Battle
printings.push(
  alt('OP13-002_egb26', 'OP13-002', 'Portgas.D.Ace', 'Extra Grand Battle 2026 Top 64 Alt-Art', NEWS + '2026/09/01/eh48Mhvyge37CuGO/batch_OP13-002.webp'),
  alt('OP11-040_egb26', 'OP11-040', 'Monkey.D.Luffy', 'Extra Grand Battle 2026 Top 16 Alt-Art', NEWS + '2026/09/01/QYmsH9xTEatXEqgz/batch_OP11-040.webp'),
  alt('OP14-033_egb26', 'OP14-033', 'Perona', 'Extra Grand Battle 2026 Top 8 Alt-Art (textured holo)', NEWS + '2026/09/01/GWuaJ9XBWTMn4JNF/batch_OP14-033.webp'),
  alt('OP14-033_egb-store', 'OP14-033', 'Perona', 'Extra Grand Battle for Stores 2026 (no texture, differs from the large-scale version)', NEWS + '2026/07/22/WvhsJX2yza1tcTTK/batch_OP14-033.webp'),
  alt('EB02-006_serial', 'EB02-006', 'Yamato', 'Serial Number Card, each copy has a unique number', PRIZE + 'EB02-006.png', 'Serial number'),
)

// ---- Older events (2023 – 2025) ----
const SITE = 'https://en.onepiece-cardgame.com'
const T23 = SITE + '/images/events/2023/officialevents/treasure_cup_february/'
const TA23 = SITE + '/images/events/2023/treasure_cup_august/'
const CH23 = SITE + '/images/events/2023/championship/prize/'
const F24 = SITE + '/images/prize/offline_regional_finalist_cardset_2024_vol2/'
const W24 = SITE + '/images/prize/offline_regional_winner_cardset_2024_vol2/'
printings.push(
  // Treasure Cups 2023
  alt('ST01-006_tc23', 'ST01-006', 'Tony Tony.Chopper', 'Treasure Cup 2023 Top 64 Alt-Art (also a side event prize)', T23 + 'card_02.png'),
  alt('ST01-002_tc23', 'ST01-002', 'Usopp', 'Treasure Cup 2023 Top 16 Alt-Art', T23 + 'card_01.png'),
  alt('ST01-013_tc23', 'ST01-013', 'Roronoa Zoro', 'Treasure Cup 2023 Top 8 Alt-Art', T23 + 'card_03.png'),
  alt('ST01-001_serial', 'ST01-001', 'Monkey.D.Luffy', 'Serial Number Card, each copy has a unique number', T23 + 'card_04.png', 'Serial number'),
  alt('OP02-018_tc23', 'OP02-018', 'Marco', 'Treasure Cup 2023 Top 64 Alt-Art', TA23 + 'card_01.png'),
  alt('ST04-005_tc23', 'ST04-005', 'Queen', 'Treasure Cup 2023 Top 16 Alt-Art', TA23 + 'card_02.png'),
  alt('OP01-025_tc23', 'OP01-025', 'Roronoa Zoro', 'Treasure Cup 2023 Top 8 Alt-Art', TA23 + 'card_03.png'),
  alt('OP01-120_serial', 'OP01-120', 'Shanks', 'Serial Number Card, each copy has a unique number (the official pages call it ST01-120)', PRIZE + 'op01-120.png?1', 'Serial number'),
  // Treasure Cups 2024
  alt('OP02-098_tc24', 'OP02-098', 'Koby', 'Treasure Cup February 2024 Top 64 Alt-Art', SITE + '/images/events/2024/treasure_cup_feb/OP02-098.png'),
  alt('ST06-012_tc24', 'ST06-012', 'Monkey.D.Garp', 'Treasure Cup February 2024 Top 16 Alt-Art', SITE + '/images/events/2024/treasure_cup_feb/ST06-012.png'),
  alt('OP01-121_tc24', 'OP01-121', 'Yamato', 'Treasure Cup May 2024 Top 64', PRIZE + 'op01-121.png'),
  alt('ST07-010_tc24', 'ST07-010', 'Charlotte Linlin', 'Treasure Cup May 2024 Top 16', PRIZE + 'st07-010.png'),
  alt('OP01-094_tc24', 'OP01-094', 'Kaido', 'Treasure Cup May 2024 Top 8', PRIZE + 'op01-094.png'),
  alt('ST12-008_tc24', 'ST12-008', 'Roronoa Zoro', 'Treasure Cup August 2024 Top 64', PRIZE + 'st12-008.png?v2'),
  alt('OP06-093_tc24', 'OP06-093', 'Perona', 'Treasure Cup August 2024 Top 16', PRIZE + 'op06-093.png?v2'),
  alt('OP01-070_tc24', 'OP01-070', 'Dracule Mihawk', 'Treasure Cup August 2024 Top 8', PRIZE + 'op01-070.png?v2'),
  alt('EB01-006_tc24', 'EB01-006', 'Tony Tony.Chopper', 'Treasure Cup November 2024 Top 64', PRIZE + 'eb01-006.png?v2'),
  alt('EB01-012_tc24', 'EB01-012', 'Cavendish', 'Treasure Cup November 2024 Top 16', PRIZE + 'eb01-012.png?v2'),
  alt('OP06-069_tc24', 'OP06-069', 'Vinsmoke Reiju', 'Treasure Cup November 2024 Top 8', PRIZE + 'op06-069.png?v2'),
  // Treasure Cups 2025
  alt('ST18-003_tc25', 'ST18-003', 'San-Gorou', 'Treasure Cup February 2025 Top 64', PRIZE + 'ST18-003.png'),
  alt('OP08-084_tc25', 'OP08-084', 'Jack', 'Treasure Cup February 2025 Top 16', PRIZE + 'OP08-084.png'),
  alt('OP09-002_tc25', 'OP09-002', 'Uta', 'Treasure Cup February 2025 Top 8', PRIZE + 'OP09-002.png'),
  alt('EB01-048_tc25', 'EB01-048', 'Laboon', 'Treasure Cup May 2025 Top 64 Alt-Art', PRIZE + 'EB01-048.png'),
  alt('OP08-067_tc25', 'OP08-067', 'Charlotte Pudding', 'Treasure Cup May 2025 Top 16 Alt-Art', PRIZE + 'OP08-067.png'),
  alt('OP09-069_tc25', 'OP09-069', 'Trafalgar Law', 'Treasure Cup May 2025 Top 8 Alt-Art', PRIZE + 'OP09-069.png'),
  alt('OP11-004_tc25', 'OP11-004', 'Kujyaku', 'Treasure Cup August 2025 Top 64', PRIZE + 'OP11-004.png'),
  alt('OP11-010_tc25', 'OP11-010', 'Hibari', 'Treasure Cup August 2025 Top 16', PRIZE + 'OP11-010.png'),
  alt('OP11-119_tc25', 'OP11-119', 'Koby', 'Treasure Cup August 2025 Top 8', PRIZE + 'OP11-119.png'),
  // Championship 2023 Regionals
  alt('OP02-114_rg23', 'OP02-114', 'Borsalino', 'Championship 2023 Regionals (Aug–Sep) Alt-Art', CH23 + 'OP02-114.png?v2'),
  alt('OP02-096_rg23', 'OP02-096', 'Kuzan', 'Championship 2023 Regionals (Aug–Sep) Alt-Art', CH23 + 'OP02-096.png?v2'),
  alt('OP02-099_rg23', 'OP02-099', 'Sakazuki', 'Championship 2023 Regionals (Aug–Sep) Alt-Art', CH23 + 'OP02-099.png?v2'),
  alt('OP02-008_rg23', 'OP02-008', 'Jozu', 'Championship 2023 Regionals (Oct–Dec) Alt-Art', CH23 + 'OP02-008.png'),
  alt('OP03-013_rg23', 'OP03-013', 'Marco', 'Championship 2023 Regionals (Oct–Dec) Alt-Art', CH23 + 'OP03-013.png'),
  alt('OP02-004_rg23', 'OP02-004', 'Edward.Newgate', 'Championship 2023 Regionals (Oct–Dec) Alt-Art', CH23 + 'OP02-004.png'),
  // Championship 2024 Regionals
  alt('ST10-013_rg24', 'ST10-013', 'Eustass"Captain"Kid', 'Championship 2024 Regionals (Mar–May) Top 64', PRIZE + 'st10-013.png?1'),
  alt('ST10-010_rg24', 'ST10-010', 'Trafalgar Law', 'Championship 2024 Regionals (Mar–May) Top 16', PRIZE + 'st10-010.png?1'),
  alt('ST10-006_rg24', 'ST10-006', 'Monkey.D.Luffy', 'Championship 2024 Regionals (Mar–May) Top 8', PRIZE + 'st10-006.png?1'),
  alt('OP03-112_rg24', 'OP03-112', 'Charlotte Pudding', 'Championship 2024 Regionals (Jun–Oct) Top 64', PRIZE + 'op03-112.png?1'),
  alt('OP03-123_rg24', 'OP03-123', 'Charlotte Katakuri', 'Championship 2024 Regionals (Jun–Oct) Top 16', PRIZE + 'op03-123.png?1'),
  alt('OP03-114_rg24', 'OP03-114', 'Charlotte Linlin', 'Championship 2024 Regionals (Jun–Oct) Top 8', PRIZE + 'op03-114.png?1'),
  alt('ST03-008_F24', 'ST03-008', 'Trafalgar Law', 'Offline Regional Finalist Card Set 2024 Vol. 2', F24 + 'st03-008_off_f.png', 'Finalist'),
  alt('P-001_F24', 'P-001', 'Monkey.D.Luffy', 'Offline Regional Finalist Card Set 2024 Vol. 2', F24 + 'p-001_off_f.png', 'Finalist'),
  alt('P-003_F24', 'P-003', 'Eustass"Captain"Kid', 'Offline Regional Finalist Card Set 2024 Vol. 2', F24 + 'p-003_off_f.png', 'Finalist'),
  alt('P-041_F24', 'P-041', 'Monkey.D.Luffy', 'Offline Regional Finalist Card Set 2024 Vol. 2', F24 + 'p-041_off_f.png', 'Finalist'),
  alt('ST03-008_C24', 'ST03-008', 'Trafalgar Law', 'Offline Regional Champion Card Set 2024 Vol. 2', W24 + 'st03-008_off_w.png', 'Champion'),
  alt('P-001_C24', 'P-001', 'Monkey.D.Luffy', 'Offline Regional Champion Card Set 2024 Vol. 2', W24 + 'p-001_off_w.png', 'Champion'),
  alt('P-003_C24', 'P-003', 'Eustass"Captain"Kid', 'Offline Regional Champion Card Set 2024 Vol. 2', W24 + 'p-003_off_w.png', 'Champion'),
  alt('P-041_C24', 'P-041', 'Monkey.D.Luffy', 'Offline Regional Champion Card Set 2024 Vol. 2', W24 + 'p-041_off_w.png', 'Champion'),
  alt('ST03-008_OF24', 'ST03-008', 'Trafalgar Law', 'Online Regional Finalist Card Set 2024 Vol. 2', SITE + '/images/prize/online_regional_finalist_cardset_2024_vol2/st03-008_on_f.png?v1', 'Finalist'),
  alt('P-001_OF24', 'P-001', 'Monkey.D.Luffy', 'Online Regional Finalist Card Set 2024 Vol. 2', SITE + '/images/prize/online_regional_finalist_cardset_2024_vol2/p-001_on_f.png?v1', 'Finalist'),
  alt('P-003_OF24', 'P-003', 'Eustass"Captain"Kid', 'Online Regional Finalist Card Set 2024 Vol. 2', SITE + '/images/prize/online_regional_finalist_cardset_2024_vol2/p-003_on_f.png?v1', 'Finalist'),
  alt('P-041_OF24', 'P-041', 'Monkey.D.Luffy', 'Online Regional Finalist Card Set 2024 Vol. 2', SITE + '/images/prize/online_regional_finalist_cardset_2024_vol2/p-041_on_f.png?v1', 'Finalist'),
  alt('ST03-008_OC24', 'ST03-008', 'Trafalgar Law', 'Online Regional Champion Card Set 2024 Vol. 2', SITE + '/images/prize/online_regional_winner_cardset_2024_vol2/st03-008_on_w.png', 'Champion'),
  alt('P-001_OC24', 'P-001', 'Monkey.D.Luffy', 'Online Regional Champion Card Set 2024 Vol. 2', SITE + '/images/prize/online_regional_winner_cardset_2024_vol2/p-001_on_w.png', 'Champion'),
  alt('P-003_OC24', 'P-003', 'Eustass"Captain"Kid', 'Online Regional Champion Card Set 2024 Vol. 2', SITE + '/images/prize/online_regional_winner_cardset_2024_vol2/p-003_on_w.png', 'Champion'),
  alt('P-041_OC24', 'P-041', 'Monkey.D.Luffy', 'Online Regional Champion Card Set 2024 Vol. 2', SITE + '/images/prize/online_regional_winner_cardset_2024_vol2/p-041_on_w.png', 'Champion'),
  alt('OP03-116_rg24', 'OP03-116', 'Shirahoshi', 'Championship 2024 Regionals (Oct–Jan) Top 64', PRIZE + 'OP03-116.png?1'),
  alt('OP05-086_rg24', 'OP05-086', 'Nefeltari Vivi', 'Championship 2024 Regionals (Oct–Jan) Top 16', PRIZE + 'OP05-086.png?1'),
  alt('OP05-091_rg24', 'OP05-091', 'Rebecca', 'Championship 2024 Regionals (Oct–Jan) Top 8', PRIZE + 'OP05-091.png?1'),
  // Championship 25-26 Regionals Season 1
  alt('OP09-050_rs1-25', 'OP09-050', 'Nami', 'CS25-26 Regionals Season 1 Top 64', PRIZE + 'OP09-050_Regional.png?v2'),
  alt('OP09-076_rs1-25', 'OP09-076', 'Roronoa Zoro', 'CS25-26 Regionals Season 1 Top 16', PRIZE + 'OP09-076_Regional.png?v2'),
  alt('OP09-065_rs1-25', 'OP09-065', 'Sanji', 'CS25-26 Regionals Season 1 Top 8', PRIZE + 'OP09-065_Regional.png?v2'),
)

// Populations set by hand (replace the calculated total).
// Regional Finalist Card Sets 25-26 Season 1 (Top 32). Offline and online sets have different stamps.
const FO25 = SITE + '/images/prize/offline_regional_finalist_cardset_25-26_season1/'
const FN25 = SITE + '/images/prize/online_regional_finalist_cardset_25-26_season1/'
const fin25: [string, string, string, Printing['colors']][] = [
  ['01', 'EB01-043', 'Spandine', ['Black']], ['02', 'OP07-021', 'Urouge', ['Green']],
  ['03', 'OP09-106', 'Nico Olvia', ['Yellow']], ['04', 'P-078', 'Adio', ['Green']],
]
for (const [n, num, name, colors] of fin25) {
  printings.push({ id: `${num}_F25`, cardNumber: num, name, variant: 'Finalist', category: 'Character', colors,
    description: 'Offline Regional Finalist Card Set 25-26 Season 1', imageUrl: FO25 + n + '.png' })
  printings.push({ id: `${num}_OF25`, cardNumber: num, name, variant: 'Finalist', category: 'Character', colors,
    description: 'Online Regional Finalist Card Set 25-26 Season 1 (online stamp)', imageUrl: FN25 + n + '.png' })
}

// CS 25-26 Finalist Card Set 1 (Finals Season 1). 6 cards per pack, one of each.
const CSF1 = SITE + '/images/prize/cs25-26_finalist_card_set/'
const csf1: [string, string, string, Printing['colors']][] = [
  ['01', 'OP07-066', 'Tony Tony.Chopper', ['Purple']], ['02', 'OP07-109', 'Monkey.D.Luffy', ['Yellow']],
  ['03', 'OP10-033', 'Nami', ['Green']], ['04', 'OP10-092', 'Perona', ['Black']],
  ['05', 'ST15-005', 'Portgas.D.Ace', ['Red']], ['06', 'ST17-003', 'Buggy', ['Blue']],
]
for (const [n, num, name, colors] of csf1)
  printings.push({ id: `${num}_CSF1`, cardNumber: num, name, variant: 'Finalist', category: 'Character', colors,
    description: 'CS 25-26 Finalist Card Set 1 (Finals Season 1)', imageUrl: CSF1 + n + '.png?v2' })

// Championship Finals 2023 and 2024: trophy cards and the 2024 Finalist / Winner card sets.
for (const place of ['1st', '2nd', '3rd'])
  printings.push(
    alt(`ST04-003_${place}`, 'ST04-003', 'Kaido', `Championship 2023 ${place} Place Trophy Card`, PRIZE + `ST04-003_${place}.png?v2`, 'Trophy'),
    alt(`OP04-112_${place}`, 'OP04-112', 'Yamato', `Championship 2024 ${place} Place Trophy Card`, PRIZE + `OP04-112_${place}.png?v2`, 'Trophy'),
  )
const cs24: [string, string, Printing['colors'], Printing['category']][] = [
  ['OP01-077', 'Perona', ['Blue'], 'Character'], ['OP05-102', 'Gedatsu', ['Yellow'], 'Character'],
  ['OP06-025', 'Camie', ['Green'], 'Character'], ['OP06-092', 'Brook', ['Black'], 'Character'],
  ['OP07-064', 'Sanji', ['Purple'], 'Character'], ['OP08-020', 'Drum Kingdom', ['Red'], 'Stage'],
]
cs24.forEach(([num, name, colors, category], i) => {
  const n = (k: number) => String(k).padStart(2, '0') + '.png'
  for (const [suffix, kind, folder, variant, period, k] of [
    ['CSF24a', 'Finalist', 'cs2024_finalist_card_set', 'Finalist', 'Sept-Oct', i + 1],
    ['CSF24b', 'Finalist', 'cs2024_finalist_card_set', 'Finalist', 'Dec-Jan', i + 7],
    ['CSW24a', 'Winner', 'cs2024_winner_card_set', 'Champion', 'Sept-Oct', i + 1],
    ['CSW24b', 'Winner', 'cs2024_winner_card_set', 'Champion', 'Dec-Jan', i + 7],
  ] as const)
    printings.push({ id: `${num}_${suffix}`, cardNumber: num, name, variant, category, colors,
      description: `Championship 2024 ${kind} Card Set (${period} Finals)`, imageUrl: PRIZE + folder + '/' + n(k) })
})

// Championship 26-27 Finals: Finalist / Winner Card Set Vol.1 (Season 1) and the Doflamingo trophy cards.
const N26 = SITE + '/onepiececg/bccard/en/news/2026/07/30/'
printings.push(
  { id: 'EB02-054_CS26F1', cardNumber: 'EB02-054', name: 'Sanji', variant: 'Finalist', category: 'Character', colors: ['Yellow'], description: 'CS 26-27 Finalist Card Set Vol.1 (Finals Season 1)', imageUrl: N26 + 'q9eJVhpxfLuRVNmL/EB02-054_F.webp' },
  { id: 'EB02-054_CS26C1', cardNumber: 'EB02-054', name: 'Sanji', variant: 'Champion', category: 'Character', colors: ['Yellow'], description: 'CS 26-27 Winner Card Set Vol.1 (Finals Season 1)', imageUrl: N26 + 'YugTuxrJXZ2qNVr9/EB02-054_C.webp' },
  { id: 'OP10-032_CS26F1', cardNumber: 'OP10-032', name: 'Tashigi', variant: 'Finalist', category: 'Character', colors: ['Green'], description: 'CS 26-27 Finalist Card Set Vol.1 (Finals Season 1)', imageUrl: N26 + '4sTw7yAOa0u6vx3R/OP10-032_F.webp' },
  { id: 'OP10-032_CS26C1', cardNumber: 'OP10-032', name: 'Tashigi', variant: 'Champion', category: 'Character', colors: ['Green'], description: 'CS 26-27 Winner Card Set Vol.1 (Finals Season 1)', imageUrl: N26 + '8w5wIWuJ2zceWcoP/OP10-032_C.webp' },
  { id: 'OP11-012_CS26F1', cardNumber: 'OP11-012', name: 'Franky', variant: 'Finalist', category: 'Character', colors: ['Red'], description: 'CS 26-27 Finalist Card Set Vol.1 (Finals Season 1)', imageUrl: N26 + 'Q0jME5Qljtw8a9xW/OP11-012_F.webp' },
  { id: 'OP11-012_CS26C1', cardNumber: 'OP11-012', name: 'Franky', variant: 'Champion', category: 'Character', colors: ['Red'], description: 'CS 26-27 Winner Card Set Vol.1 (Finals Season 1)', imageUrl: N26 + 'efmJcrpQE6rlmQ1p/OP11-012_C.webp' },
  { id: 'OP13-046_CS26F1', cardNumber: 'OP13-046', name: 'Vista', variant: 'Finalist', category: 'Character', colors: ['Blue'], description: 'CS 26-27 Finalist Card Set Vol.1 (Finals Season 1)', imageUrl: N26 + 'YwVzzLeKLC2TL0RQ/OP13-046_F.webp' },
  { id: 'OP13-046_CS26C1', cardNumber: 'OP13-046', name: 'Vista', variant: 'Champion', category: 'Character', colors: ['Blue'], description: 'CS 26-27 Winner Card Set Vol.1 (Finals Season 1)', imageUrl: N26 + '8UO1NaMe93MGE8HB/OP13-046_C.webp' },
  { id: 'OP13-067_CS26F1', cardNumber: 'OP13-067', name: 'Scopper Gaban', variant: 'Finalist', category: 'Character', colors: ['Purple'], description: 'CS 26-27 Finalist Card Set Vol.1 (Finals Season 1)', imageUrl: N26 + '50TlpJiVYJCOayyr/OP13-067_F.webp' },
  { id: 'OP13-067_CS26C1', cardNumber: 'OP13-067', name: 'Scopper Gaban', variant: 'Champion', category: 'Character', colors: ['Purple'], description: 'CS 26-27 Winner Card Set Vol.1 (Finals Season 1)', imageUrl: N26 + '619v6FrUpPA3yPym/OP13-067_C.webp' },
  { id: 'OP13-087_CS26F1', cardNumber: 'OP13-087', name: 'Saint Charlos', variant: 'Finalist', category: 'Character', colors: ['Black'], description: 'CS 26-27 Finalist Card Set Vol.1 (Finals Season 1)', imageUrl: N26 + 'jnw5uRSnkqxbBy1r/OP13-087_F.webp' },
  { id: 'OP13-087_CS26C1', cardNumber: 'OP13-087', name: 'Saint Charlos', variant: 'Champion', category: 'Character', colors: ['Black'], description: 'CS 26-27 Winner Card Set Vol.1 (Finals Season 1)', imageUrl: N26 + 'BrYFLtMUCXxlZPU1/OP13-087_C.webp' },
  { id: 'OP14-069_1st', cardNumber: 'OP14-069', name: 'Donquixote Doflamingo', variant: 'Trophy', category: 'Character', colors: ['Purple'], description: 'CS 26-27 1st Place Trophy Card', imageUrl: N26 + 'ecUbpSog0fhFGRmv/batch_OP14-069_1.webp' },
  { id: 'OP14-069_2nd', cardNumber: 'OP14-069', name: 'Donquixote Doflamingo', variant: 'Trophy', category: 'Character', colors: ['Purple'], description: 'CS 26-27 2nd Place Trophy Card', imageUrl: N26 + '1VzVYMHxJlljSNgB/batch_OP14-069_2.webp' },
  { id: 'OP14-069_3rd', cardNumber: 'OP14-069', name: 'Donquixote Doflamingo', variant: 'Trophy', category: 'Character', colors: ['Purple'], description: 'CS 26-27 3rd Place Trophy Card', imageUrl: N26 + '1nsBFr01CJ3AjnFN/batch_OP14-069_3.webp' },
)

// Uncut sheets (prize sheets of a whole set's cards).
printings.push(
  { id: 'UNCUT_OP-12', cardNumber: 'OP-12', name: 'Uncut Sheet [OP-12]', variant: 'Uncut sheet', description: 'Uncut sheet prize', imageUrl: PRIZE + 'uncut_sheet_op12.png' },
  { id: 'UNCUT_OP-13', cardNumber: 'OP-13', name: 'Uncut Sheet [OP-13]', variant: 'Uncut sheet', description: 'Uncut sheet prize', imageUrl: PRIZE + 'uncut_sheet_op13.png' },
  { id: 'UNCUT_OP14-EB04', cardNumber: 'OP-14', name: 'Uncut Sheet [OP-14 / OP14-EB04]', variant: 'Uncut sheet', description: 'Uncut Sheet [OP-14], listed as [OP14-EB04] on the Treasure Cup May 2026 page', imageUrl: NEWS + '2026/03/18/J4C1UZUthHUGNgWJ/uncut_sheet_op14.webp' },
  { id: 'UNCUT_OP-15', cardNumber: 'OP-15', name: 'Uncut Sheet [OP-15]', variant: 'Uncut sheet', description: 'Uncut sheet prize', imageUrl: NEWS + '2026/07/23/COKTsCasMkKyZPjc/image_e-OP15_uncutsheet.webp' },
  { id: 'UNCUT_OP-16', cardNumber: 'OP-16', name: 'Uncut Sheet [OP-16]', variant: 'Uncut sheet', description: 'Uncut sheet prize', imageUrl: NEWS + '2026/11/09/GnYvXrbXWa2t2j9b/image_OPCGE-UncutSheet_OP-16.webp' },
  { id: 'UNCUT_EB-03', cardNumber: 'EB-03', name: 'Uncut Sheet [EB03]', variant: 'Uncut sheet', description: 'Uncut sheet prize (image supplied by the site owner)', imageUrl: 'owner/uncut-eb03.webp' },
  { id: 'UNCUT_OP-05', cardNumber: 'OP-05', name: 'Uncut Sheet [OP-05]', variant: 'Uncut sheet', description: 'Championship 2023 Uncut Sheet (OP-05)', imageUrl: PRIZE + 'uncut_sheet.png?v2' },
  { id: 'UNCUT_CS2024a', cardNumber: 'CS2024a', name: 'Championship 2024 Uncut Sheet (Sept-Oct Finals)', variant: 'Uncut sheet', description: 'Uncut sheet prize', imageUrl: PRIZE + 'uncut_sheet_season.png?v2' },
  { id: 'UNCUT_CS2024b', cardNumber: 'CS2024b', name: 'Championship 2024 Uncut Sheet (Dec-Jan Finals)', variant: 'Uncut sheet', description: 'Uncut sheet prize', imageUrl: PRIZE + 'uncut_sheet_season_02.png?v2' },
  { id: 'UNCUT_OP-06', cardNumber: 'OP-06', name: 'Uncut Sheet [OP-06]', variant: 'Uncut sheet', description: 'Uncut sheet prize', imageUrl: PRIZE + 'uncut_sheet_op06.png' },
  { id: 'UNCUT_OP-07', cardNumber: 'OP-07', name: 'Uncut Sheet [OP-07]', variant: 'Uncut sheet', description: 'Uncut sheet prize', imageUrl: PRIZE + 'uncut_sheet_op07.png?v2' },
  { id: 'UNCUT_OP-08', cardNumber: 'OP-08', name: 'Uncut Sheet [OP-08]', variant: 'Uncut sheet', description: 'Uncut sheet prize', imageUrl: PRIZE + 'uncut_sheet_op08.png' },
  { id: 'UNCUT_OP-09', cardNumber: 'OP-09', name: 'Uncut Sheet [OP-09]', variant: 'Uncut sheet', description: 'Uncut sheet prize', imageUrl: PRIZE + 'uncut_sheet_op09.png' },
  { id: 'UNCUT_OP-10', cardNumber: 'OP-10', name: 'Uncut Sheet [OP-10]', variant: 'Uncut sheet', description: 'Uncut sheet prize', imageUrl: PRIZE + 'uncut_sheet_op10.png' },
  { id: 'UNCUT_OP-11', cardNumber: 'OP-11', name: 'Uncut Sheet [OP-11]', variant: 'Uncut sheet', description: 'Uncut sheet prize', imageUrl: PRIZE + 'uncut_sheet_op11.png' },
)

// Jumbo cards from Championship Finals.
printings.push(
  { id: 'JUMBO_OP09-061', cardNumber: 'OP09-061', name: 'Monkey.D.Luffy', variant: 'Jumbo card', category: 'Leader', description: 'CS 25-26 Jumbo Card OP09-061 Monkey.D.Luffy', imageUrl: PRIZE + 'OP09-061_cs25-26_jumbo_card.png?1', },
  { id: 'JUMBO_OP13-003', cardNumber: 'OP13-003', name: 'Gol.D.Roger', variant: 'Jumbo card', category: 'Leader', description: 'CS 25-26 Jumbo Card 2', imageUrl: PRIZE + 'cs25-26_jumbo_card_2/01.png', },
  { id: 'JUMBO_OP13-001', cardNumber: 'OP13-001', name: 'Monkey.D.Luffy', variant: 'Jumbo card', category: 'Leader', description: 'CS26-27 Jumbo Card', imageUrl: NEWS + '2026/07/30/KnwTrKbbpXU5fpkq/batch_OP13-001_p1.webp', },
)

// Red Bull Double DON!! (2026).
printings.push(
  { id: 'PRB02-005_rb', cardNumber: 'PRB02-005', name: 'Monkey.D.Luffy', variant: 'Promo', category: 'Character', description: 'Red Bull Double DON!! participation promo', imageUrl: PRIZE + 'PRB02-005.png' },
  { id: 'PRB02-005_rb-win', cardNumber: 'PRB02-005', name: 'Monkey.D.Luffy', variant: 'Winner promo', category: 'Character', description: 'Red Bull Double DON!! Winner (silver foil, gold stamp)', imageUrl: PRIZE + 'PRB02-005_02.png' },
  { id: 'PRB02-005_rb-fin', cardNumber: 'PRB02-005', name: 'Monkey.D.Luffy', variant: 'Winner promo', category: 'Character', description: 'Red Bull Double DON!! Finals (silver foil, gold stamp, textured foil)', imageUrl: PRIZE + 'PRB02-005_03.png' },
)

// Regionals and Finals card sets read from the set images (one of each card per pack).
type SetCard = [string, string, NonNullable<Printing['colors']>[number], Printing['category']?]
const cardSet = (code: string, desc: string, base: string, cards: SetCard[], variant: Printing['variant']) =>
  cards.map(([num, name, color, category = 'Character'], i) => ({ id: `${num}_${code}`, cardNumber: num, name, variant, category, colors: [color],
    description: desc, imageUrl: base + String(i + 1).padStart(2, '0') + '.png' }) as Printing)
const R23A: SetCard[] = [['OP02-035', 'Trafalgar Law', 'Green'], ['OP02-098', 'Koby', 'Black'], ['ST01-004', 'Sanji', 'Red'], ['ST03-014', 'Marshall.D.Teach', 'Blue'], ['ST04-008', 'Jack', 'Purple'], ['ST07-008', 'Charlotte Pudding', 'Yellow']]
const R23B: SetCard[] = [['OP01-006', 'Otama', 'Red'], ['OP02-053', 'Crocodile', 'Blue'], ['OP03-026', 'Kuroobi', 'Green'], ['OP03-069', 'Minorhinoceros', 'Purple'], ['OP03-086', 'Spandam', 'Black'], ['OP03-109', 'Charlotte Chiffon', 'Yellow']]
const R24A: SetCard[] = [['OP03-089', 'Brannew', 'Black'], ['OP03-102', 'Sanji', 'Yellow'], ['ST01-015', 'Gum-Gum Jet Pistol', 'Red', 'Event'], ['ST02-008', 'Scratchmen Apoo', 'Green']]
const R24C: SetCard[] = [['OP01-015', 'Tony Tony.Chopper', 'Red'], ['OP02-063', 'Mr.1(Daz.Bonez)', 'Blue'], ['OP06-110', 'Nekomamushi', 'Yellow'], ['OP07-091', 'Monkey.D.Luffy', 'Black']]
const R25B: SetCard[] = [['EB01-003', 'Kid & Killer', 'Red'], ['OP07-047', 'Trafalgar Law', 'Blue'], ['P-085', 'Jewelry Bonney', 'Yellow'], ['P-089', 'Tony Tony.Chopper', 'Yellow']]
const R25A: SetCard[] = [['EB01-043', 'Spandine', 'Black'], ['OP07-021', 'Urouge', 'Green'], ['OP09-106', 'Nico Olvia', 'Yellow'], ['P-078', 'Adio', 'Green']]
const F2526B: SetCard[] = [['OP06-063', 'Vinsmoke Sora', 'Purple'], ['OP09-043', 'Alvida', 'Blue'], ['OP09-089', 'Stronger', 'Black'], ['OP10-107', 'Jewelry Bonney', 'Yellow'], ['P-069', 'Koala', 'Red']]
const P23 = SITE + '/images/events/2023/championship/prize/'
const PZ = SITE + '/images/prize/'
printings.push(
  ...cardSet('R23F', 'Offline Regional 2023 Finalist Card Set', P23 + 'offline_regional_finalist_card_set/', R23A, 'Finalist'),
  ...cardSet('R23C', 'Offline Regional 2023 Champion Card Set', P23 + 'offline_regional_champion_card_set/', R23A, 'Champion'),
  ...cardSet('OR23F', 'Online Regional 2023 Finalist Card Set', P23 + 'online_regional_finalist_card_set/', R23A, 'Finalist'),
  ...cardSet('OR23C', 'Online Regional 2023 Champion Card Set', P23 + 'online_regional_champion_card_set/', R23A, 'Champion'),
  ...cardSet('R23F2', 'Offline Regional 2023 Finalist Card Set Vol.2', P23 + 'offline_regional_finalist_card_set_vol2/', R23B, 'Finalist'),
  ...cardSet('R23C2', 'Offline Regional 2023 Champion Card Set Vol.2', P23 + 'offline_regional_champion_card_set_vol2/', R23B, 'Champion'),
  ...cardSet('OR23F2', 'Online Regional 2023 Finalist Card Set Vol.2', P23 + 'online_regional_finalist_card_set_vol2/', R23B, 'Finalist'),
  ...cardSet('OR23C2', 'Online Regional 2023 Champion Card Set Vol.2', P23 + 'online_regional_champion_card_set_vol2/', R23B, 'Champion'),
  ...cardSet('R24F1', 'Offline Regional Finalist Card Set 2024 Vol.1', PZ + 'offline_regional_finalist_cardset_2024_vol1/', R24A, 'Finalist'),
  ...cardSet('R24C1', 'Offline Regional Champion Card Set 2024 Vol.1', PZ + 'offline_regional_winner_cardset_2024_vol1/', R24A, 'Champion'),
  ...cardSet('OR24F1', 'Online Regional Finalist Card Set 2024 Vol.1', PZ + 'online_regional_finalist_cardset_2024_vol1/', R24A, 'Finalist'),
  ...cardSet('OR24C1', 'Online Regional Champion Card Set 2024 Vol.1', PZ + 'online_regional_winner_cardset_2024_vol1/', R24A, 'Champion'),
  ...cardSet('R24F3', 'Offline Regional Finalist Card Set 2024 Vol.3', PZ + 'offline_regional_finalist_cardset_2024_vol3/', R24C, 'Finalist'),
  ...cardSet('R24C3', 'Offline Regional Champion Card Set 2024 Vol.3', PZ + 'offline_regional_winner_cardset_2024_vol3/', R24C, 'Champion'),
  ...cardSet('OR24F3', 'Online Regional Finalist Card Set 2024 Vol.3', PZ + 'online_regional_finalist_cardset_2024_vol3/', R24C, 'Finalist'),
  ...cardSet('OR24C3', 'Online Regional Champion Card Set 2024 Vol.3', PZ + 'online_regional_winner_cardset_2024_vol3/', R24C, 'Champion'),
  ...cardSet('C25', 'Offline Regional Champion Card Set 25-26 Season 1', PZ + 'offline_regional_champion_cardset_25-26_season1/', R25A, 'Champion'),
  ...cardSet('OC25', 'Online Regional Champion Card Set 25-26 Season 1', PZ + 'online_regional_champion_cardset_25-26_season1/', R25A, 'Champion'),
  ...cardSet('F25B', 'Offline Regional Finalist Card Set 2025 Vol.2', PZ + 'offline_regional_finalist_pack_25-26_season2/', R25B, 'Finalist'),
  ...cardSet('C25B', 'Offline Regional Champion Card Set 2025 Vol.2', PZ + 'offline_regional_champion_pack_25-26_season2/', R25B, 'Champion'),
  ...cardSet('OF25B', 'Online Regional Finalist Card Set 2025 Vol.2', PZ + 'online_regional_finalist_cardset_2025_vol2/', R25B, 'Finalist'),
  ...cardSet('OC25B', 'Online Regional Champion Card Set 2025 Vol.2', PZ + 'online_regional_champion_cardset_2025_vol2/', R25B, 'Champion'),
  ...cardSet('CSF2', 'CS 25-26 Finalist Card Set 2 (Finals Season 2)', PZ + 'cs25-26_finalist_card_set_2/', F2526B, 'Finalist'),
  ...cardSet('CSW2', 'CS 25-26 Winner Card Set 2 (Finals Season 2)', PZ + 'cs25-26_winner_card_set_2/', F2526B, 'Champion'),
)

// CS 25-26 Winner Card Set 1 (Finals Season 1): assumed to be the Finalist Card Set 1 cards with a winner stamp. No official image yet.
// The images are edited previews: the Finalist Card Set 1 image with "Finalist" swapped for "Champion", as on Winner Card Set 2.
for (const [n, num, name, colors] of csf1)
  printings.push({ id: `${num}_CSW1`, cardNumber: num, name, variant: 'Champion', category: 'Character', colors,
    description: 'CS 25-26 Winner Card Set 1 (Finals Season 1). The site shows no image of this set; the cards are assumed to match Finalist Card Set 1.', imageUrl: `owner/csw1-${n}.webp`,
    imageNote: 'Edited preview, not an official image: the Finalist Card Set 1 picture with the stamp changed to "Champion".' })

// Store-level events from the past-events archive. Store versions have their own frames, so they are separate printings.
const STC = 'https://en.onepiece-cardgame.com/images/prize/'
const SC23 = 'https://en.onepiece-cardgame.com/images/events/2023/championship/prize/'
printings.push(
  alt('OP06-093_stc24', 'OP06-093', 'Perona', 'Store Treasure Cup August 2024 Champion (store version)', STC + 'op06-093_store.png?v2'),
  alt('OP08-067_stc25', 'OP08-067', 'Charlotte Pudding', 'Store Treasure Cup May 2025 Champion (store version)', STC + 'OP08-067_store.png?v2'),
  alt('OP12-031_stc25', 'OP12-031', 'Tashigi', 'Store Treasure Cup November 2025 Alt-Art (store version)', STC + 'OP12-031_store.png?v2'),
  alt('OP13-120_stc25', 'OP13-120', 'Sabo', 'Store Treasure Cup November 2025 Champion', STC + 'OP13-120_store.png?v2'),
  alt('OP13-119_stc26', 'OP13-119', 'Portgas.D.Ace', 'Store Treasure Cup March 2026 Alt-Art (store version)', STC + 'OP13-119_store.png'),
  alt('P-001_sc23', 'P-001', 'Monkey.D.Luffy', 'Store Championship Wave 1 2023 Winner Card', SC23 + 'P-001.png?v2', 'Winner promo'),
  alt('P-003_sc23', 'P-003', 'Eustass"Captain"Kid', 'Store Championship Wave 2 2023 Winner Card', SC23 + 'P-003.png', 'Winner promo'),
  ...(['1st', '2nd', '3rd'] as const).map((place, i) => alt(`OP07-109_wf24-${place}`, 'OP07-109', 'Monkey.D.Luffy', `Championship 2024 World Final ${place} Place Prize (${['gold', 'silver', 'bronze'][i]})`, STC + `world-final/WF_EN_0${i + 1}${['gold', 'silver', 'bronze'][i]}.png`, 'Trophy')),
)

// Flame-Flame Fruit Coliseum (2026-27). The same six cards are given in every region.
const FF = NEWS + '2026/07/31/'
printings.push(
  alt('OP10-022_ff', 'OP10-022', 'Trafalgar Law', 'Flame-Flame Fruit Coliseum', FF + 'hhq7h6lpwycXguyw/batch_OP10-022.webp'),
  alt('OP10-042_ff', 'OP10-042', 'Usopp', 'Flame-Flame Fruit Coliseum', FF + 'FuBssHtMeTQALo8o/batch_OP10-042.webp'),
  alt('OP13-004_ff', 'OP13-004', 'Sabo', 'Flame-Flame Fruit Coliseum', FF + 'xujfuF1HWyuLY8vv/batch_OP13-004.webp'),
  alt('OP14-060_ff', 'OP14-060', 'Donquixote Doflamingo', 'Flame-Flame Fruit Coliseum', FF + '4RJf9t0ViwIHXqhh/batch_OP14-060.webp'),
  alt('OP15-039_ff', 'OP15-039', 'Rebecca', 'Flame-Flame Fruit Coliseum', FF + 'aVnqQFcesPwnQP4m/batch_OP15-039.webp'),
  alt('OP15-002_ff', 'OP15-002', 'Lucy', 'Flame-Flame Fruit Coliseum', FF + 'abKFs9VHfrb47RKj/batch_OP15-002.webp'),
  { id: 'TROPHY_ff-na', cardNumber: 'FFC', name: 'Flame-Flame Fruit Coliseum North America Champion', variant: 'Trophy', description: 'Champion Trophy Card (North America)', imageUrl: NEWS + '2026/08/28/1pbRATlhfwQ4iNJP/ENG_forNorthAmerica_meramera_torophy_dummy.webp' },
  { id: 'TROPHY_ff-eu', cardNumber: 'FFC', name: 'Flame-Flame Fruit Coliseum Europe Champion', variant: 'Trophy', description: 'Champion Trophy Card (Europe)', imageUrl: FF + 'YApjRmfrsc1MThsO/ENG_forEurope_meramera_torophy_dummy_sample.webp' },
  { id: 'TROPHY_ff-la', cardNumber: 'FFC', name: 'Flame-Flame Fruit Coliseum Latin America Champion', variant: 'Trophy', description: 'Champion Trophy Card (Latin America)', imageUrl: NEWS + '2026/10/19/2no9hg41VsVnM82s/ENG_forLatinAmerica_meramera_torophy_dummy_sample.webp' },
  { id: 'TROPHY_ff-oc', cardNumber: 'FFC', name: 'Flame-Flame Fruit Coliseum Oceania Champion', variant: 'Trophy', description: 'Champion Trophy Card (Oceania)', imageUrl: NEWS + '2026/10/19/NRGAEFGs0AY40Ftw/ENG_forOceania_meramera_torophy_dummy_sample.webp' },
)

// World Finals 2023 and 25-26 (one copy per place, across all languages).
const WFA = 'https://asia-en.onepiece-cardgame.com/images/prize/'
const WF25 = 'https://en.onepiece-cardgame.com/images/prize/cs25-26_world_finals/'
printings.push(
  ...(['1st', '2nd', '3rd'] as const).map((place, i) => alt(`OP05-119_wf23-${place}`, 'OP05-119', 'Monkey.D.Luffy', `Championship 2023 World Final ${place} Place Prize (${['gold', 'silver', 'bronze'][i]})`, WFA + `OP05-119_${['gold', 'silver', 'bronze'][i]}.png?v2`, 'Trophy')),
  ...(['1st', '2nd', '3rd'] as const).map((place, i) => alt(`WF25_${place}`, 'CS25-26 WF', 'Monkey.D.Luffy', `CS25-26 World Final ${place} Place Trophy Card (serial 001/001)`, WF25 + `${['first', 'second', 'third'][i]}_place_trophy_card.png`, 'Trophy')),
)

// Serial cards that come as random pulls from packs. They can't be counted from the official pages.
printings.push(
  { id: 'OP08-106_serial', cardNumber: 'OP08-106', name: 'Nami', variant: 'Serial number', category: 'Character', colors: ['Yellow'],
    description: 'Serial Number Card, random pull from the CS 26-27 Celebration Pack',
    imageUrl: NEWS + '2026/07/30/gAhC44oXjIIvlwBS/batch_OP_serial_nami.webp',
    otherSources: [
      { label: 'CS 26-27 Celebration Pack (random pull)', url: 'https://en.onepiece-cardgame.com/events/26-27_Finals_Season_2.html', note: 'Packs are given at Finals (Top 512 and other tiers) and on the Finals side-event prize wall. 2 cards per pack.' },
    ] },
  { id: 'OP07-109_serial', cardNumber: 'OP07-109', name: 'Monkey.D.Luffy', variant: 'Serial number', category: 'Character', colors: ['Yellow'],
    description: 'Serial Number Card, random pull from the Championship 2024 Event Pack',
    imageUrl: SITE + '/images/prize/cs2024_event_pack/02.png',
    otherSources: [
      { label: 'Championship 2024 Event Pack (random pull)', url: 'https://en.onepiece-cardgame.com/events/2024/championship/finals.php', note: 'Event Packs (2 cards per pack) were given at the Championship 2024 Finals: 2 per player for participation, more for higher placings.' },
    ] },
)

// Winner promos from casual store events (added on request; store counts aren't published, so they're not countable).
const EV = SITE + '/images/events/'
const wp = (id: string, num: string, name: string, desc: string, img: string, cat: Printing['category'] = 'Character'): Printing =>
  ({ id, cardNumber: num, name, variant: 'Winner promo', category: cat, description: desc, imageUrl: img })
printings.push(
  wp('P-001_spr22', 'P-001', 'Monkey.D.Luffy', 'Super Pre-Release Event 2022 Winner Card (Silver Foil Ver.)', EV + '2022/officialevents/super_pre-release/card_06.png'),
  wp('P-036_pr04', 'P-036', 'Monkey.D.Luffy', 'OP-04 Pre-Release Tournament Winner (Silver Foil + Gold Stamp)', EV + '2023/store_tournament_op04/card_02.png?1'),
  wp('P-041_1st', 'P-041', 'Monkey.D.Luffy', '1st Anniversary Tournament Winner (Silver Foil + Gold Stamp)', PRIZE + 'P-041.png?v2'),
  wp('P-045_pr06', 'P-045', 'Roronoa Zoro', 'OP-06 Pre-Release Tournament Winner (Silver Foil + Gold Stamp)', EV + '2024/store_tournament_op06/card_02.png?1'),
  wp('ST01-007_ny25', 'ST01-007', 'Nami', '2025 New Year Event Winner', PRIZE + 'ST01-007_win.png?v2'),
  wp('ST01-012_3rd', 'ST01-012', 'Monkey.D.Luffy', '3rd Anniversary Event Winner (Silver Foil + Gold Stamp)', EV + '2025/store_tournament_op13/card_01.png'),
  wp('OP07-053_3rd', 'OP07-053', 'Portgas.D.Ace', '3rd Anniversary Event Winner (Silver Foil + Gold Stamp)', EV + '2025/store_tournament_op13/card_02.png'),
  wp('OP09-027_3rd', 'OP09-027', 'Sabo', '3rd Anniversary Event Winner (Silver Foil + Gold Stamp)', EV + '2025/store_tournament_op13/card_03.png'),
  ...([['P-111', 'Nico Robin'], ['P-112', 'Nami'], ['P-113', 'Jewelry Bonney']] as const).map(([n, name]) =>
    wp(`${n}_hb`, n, name, 'Heroines Battle Winner Pack (random pull, 3 cards in the pack)', PRIZE + `winner_pack_eb03/${n}.png`)),
  wp('EB03-006_hb2', 'EB03-006', 'Nami', 'Heroines Battle Vol.2 Winner', 'https://en.onepiece-cardgame.com/onepiececg/bccard/en/news/2026/10/08/Xzk5KF4NIj8FhKM7/EB03-006_win.webp'),
  ...([['OP06-101', 'O-Nami'], ['EB01-027', 'Mr.1(Daz.Bonez)'], ['ST16-005', 'Monkey.D.Luffy'], ['OP09-002', 'Uta'], ['OP09-069', 'Trafalgar Law'], ['OP10-085', 'Jesus Burgess']] as const).map(([n, name], i) =>
    wp(`${n}_bdp`, n, name, 'Beginners Deck Party [ST-23]~[ST-28] Winner Pack (random pull, 6 cards in the pack, silver foil)', PRIZE + `winner_pack_st23-28/0${i + 1}.png`)),
)

// Pre-release winner cards (called Release Events from OP-10 on), plus the anniversary events that launched OP-09, OP-17 and OP-18.
const relWin = (id: string, num: string, name: string, color: Color | Color[], desc: string, img: string, cat: Printing['category'] = 'Character'): Printing =>
  ({ ...wp(id, num, name, desc, img, cat), colors: [color].flat() })
const FOIL = '(Silver Foil + Gold Stamp)'
printings.push(
  relWin('P-025_pr02', 'P-025', 'Smoker', 'Black', 'OP-02 Pre-Release Tournament Winner (Gold Stamp)', EV + '2023/store_tournament_op02/card_02.png'),
  relWin('ST01-009_pr03', 'ST01-009', 'Nefeltari Vivi', 'Red', `OP-03 Pre-Release Tournament Winner ${FOIL}`, EV + '2023/store_tournament_op03/card_02.png?1'),
  relWin('P-067_pr07', 'P-067', 'Eustass"Captain"Kid', 'Green', `OP-07 Pre-Release Tournament Winner ${FOIL}`, EV + '2024/store_tournament_op07/card_02.png'),
  relWin('P-071_pr08', 'P-071', 'Marco', 'Blue', `OP-08 Pre-Release Tournament Winner ${FOIL}`, EV + '2024/store_tournament_op08/card_02.png'),
  ...([['OP02-022', 'Whitebeard Pirates', 'Red'], ['OP02-034', 'Tony Tony.Chopper', 'Green'], ['OP03-116', 'Shirahoshi', 'Yellow'], ['OP07-040', 'Crocodile', 'Blue'], ['P-045', 'Roronoa Zoro', 'Purple'], ['ST06-006', 'Tashigi', 'Black']] as const).map(([n, name, color], i) =>
    relWin(`${n}_st15re`, n, name, color, '[ST-15]~[ST-20] Release Event Winner Pack (random pull, 6 cards in the pack, silver foil)', PRIZE + `winner_pack_st15-20/0${i + 1}.png`, n === 'OP02-022' ? 'Event' : 'Character')),
  ...([['ST13-001', 'Sabo', ['Red', 'Yellow']], ['ST13-002', 'Portgas.D.Ace', ['Blue', 'Yellow']], ['ST13-003', 'Monkey.D.Luffy', ['Black', 'Yellow']]] as [string, string, Color[]][]).map(([n, name, colors]) =>
    relWin(`${n}_ann2`, n, name, colors, '2nd Anniversary Tournament (OP-09) Winner Card Set (Gold Stamp)', PRIZE + `${n}.png?v2`, 'Leader')),
  relWin('P-084_re10', 'P-084', 'Buggy', 'Blue', `OP-10 Release Event Winner ${FOIL}`, EV + '2025/store_tournament_op10/card_03.png'),
  relWin('P-081_re11', 'P-081', 'Dracule Mihawk', 'Blue', `OP-11 Release Event Winner ${FOIL}`, EV + '2025/store_tournament_op11/card_03.png'),
  relWin('P-092_re12', 'P-092', 'Koby', 'Red', `OP-12 Release Event Winner ${FOIL}`, EV + '2025/store_tournament_op12/card_03.png'),
  relWin('P-096_re14', 'P-096', 'Girl', 'Blue', 'OP14-EB04 Release Event Winner', EV + '2026/store-tournament-op14/card_02.png'),
  relWin('P-115_re15', 'P-115', 'Boa Hancock', 'Yellow', 'OP15-EB04 Release Event Winner', EV + '2026/store-tournament-op15/card_03.png'),
  relWin('P-135_re16', 'P-135', 'Monkey.D.Luffy', 'Green', 'OP-16 Release Event Winner', NEWS + '2026/05/01/yl0fiMuHcNlWRbjk/batch_P-135_win.png'),
  relWin('P-110_ann4', 'P-110', 'Monkey.D.Luffy', 'Blue', `4th Anniversary Event (OP-17 Release Event) Winner ${FOIL}`, NEWS + '2026/07/22/5lEtOP1crQt7YWnS/batch_P110_win.webp'),
  relWin('P-161_ann4', 'P-161', 'Monkey.D.Luffy', 'Yellow', `4th Anniversary Event (OP-18 Release Event) Winner ${FOIL}`, NEWS + '2026/10/23/wUl9RkNJbK2CJ9hm/batch_P-161_win.webp'),
  relWin('OP14-083_st37re', 'OP14-083', 'Ms. Wednesday', 'Black', 'ST-37 & ST-38 Release Event Winner Pack', NEWS + '2026/11/09/gMtO03F3M6HnvwAO/OP14-083_win.webp'),
  relWin('EB02-017_eb06re', 'EB02-017', 'Nami', 'Green', `EB-06 Release Event Winner ${FOIL}`, NEWS + '2026/12/16/k4qzuv31igxBXRji/batch_EB02-017_win.webp'),
)

// 3on3 Cup 2023 alt-arts and the Pirates League 2025 textured event card.
const TO3 = SITE + '/images/events/2023/3on3/'
printings.push(
  ...([['ST01-006', 'Tony Tony.Chopper'], ['ST01-002', 'Usopp'], ['ST01-013', 'Roronoa Zoro']] as const).flatMap(([n, name]) => [
    { id: `${n}_3on3`, cardNumber: n, name, variant: 'Other alt art' as const, category: 'Character' as const, description: '3on3 Cup 2023 Top Prize (Alt-Art)', imageUrl: TO3 + `${n.toLowerCase()}.png` },
    { id: `${n}_3on3-win`, cardNumber: n, name, variant: 'Champion' as const, category: 'Character' as const, description: '3on3 Cup 2023 Winner Prize (Alt-Art)', imageUrl: TO3 + `${n.toLowerCase()}-winner.png` },
  ]),
  { id: 'OP05-076_pl25', cardNumber: 'OP05-076', name: "When You're at Sea You Fight against Pirates!!", variant: 'Promo', category: 'Event',
    description: 'Pirates League 2025 Top 32 Teams (Silver Foil + Textured Foil)', imageUrl: PRIZE + 'OP05-076_win.png' },
)

printings.push(...packPrintings)
printings.push(...mangaPrintings)
printings.push(...spPrintings)

const overrides: Record<string, Printing['populationOverride']> = {
  'OP08-106_serial': { value: 1200, note: 'Serial print run: numbered up to 1,200' },
  'OP07-109_serial': { value: 1000, note: 'Serial print run: numbered up to 1,000' },
}
for (const p of printings) if (overrides[p.id]) p.populationOverride = overrides[p.id]

// Print runs read from the numbering on the official card images (e.g. "/700"). Shown next to the copies given out so far.
const printRuns: Record<string, number> = {
  'ST01-001_serial': 700, 'OP01-120_serial': 1000, 'OP07-119_serial': 1000, 'EB04-061_serial': 1000, 'OP12-020_serial': 600, 'EB02-006_serial': 5000,
}
for (const p of printings) if (printRuns[p.id]) p.printRun = printRuns[p.id]

// Notes shown next to the population.
const popNotes: Record<string, string> = {
  'EB02-006_serial': '(Also given in Local EGB)',
  'OP08-106_serial': '(Given in random packs)',
  'OP07-109_serial': '(Given in random packs)',
}
for (const n of ['OP07-066', 'OP07-109', 'OP10-033', 'OP10-092', 'ST15-005', 'ST17-003']) popNotes[`${n}_CSW1`] = '(Community reports say about 24-30 exist; the official pages only show the 2 Finals Season 1 champions)'
for (const p of printings) if (popNotes[p.id]) p.populationNote = popNotes[p.id]

// Alt-art tier group set by hand. (The OP14-033 Perona from Extra Grand Battle for Stores is a store prize,
// Top 4 / Champion, not a Top 8 card, so it is left to fall under "Other alt art".)
const altTiers: Record<string, Printing['altTier']> = {}
for (const p of printings) if (altTiers[p.id]) p.altTier = altTiers[p.id]

// Illustrator credits (see artists.ts).
for (const p of printings) if (artists[p.id]) p.artist = artists[p.id]
