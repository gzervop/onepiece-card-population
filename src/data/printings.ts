import type { Printing } from './types'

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
  alt('OP07-113_F1', 'OP07-113', 'Roronoa Zoro', 'Regionals Finalist Card Set 26-27 Vol.1 (art 1)', NEWS + '2026/03/23/yI4jN9tEuoWl29zl/01_1.webp', 'Finalist'),
  alt('OP07-113_F2', 'OP07-113', 'Roronoa Zoro', 'Regionals Finalist Card Set 26-27 Vol.1 (art 2)', NEWS + '2026/03/23/ZTfNXue0B1t8T8n3/02_1.webp', 'Finalist'),
  alt('OP12-089_F', 'OP12-089', 'Hack', 'Regionals Finalist Card Set 26-27 Vol.1', NEWS + '2026/03/23/nC84yVqbpuFTqsvc/03_1.webp', 'Finalist'),
  alt('ST12-003_F', 'ST12-003', 'Dracule Mihawk', 'Regionals Finalist Card Set 26-27 Vol.1', NEWS + '2026/03/23/swM6g9kPMoWEnnwo/04_1.webp', 'Finalist'),
  alt('OP07-113_C1', 'OP07-113', 'Roronoa Zoro', 'Regionals Champion Card Set 26-27 Vol.1 (art 1)', NEWS + '2026/03/23/PiialOPYKgGKSov2/01_2.webp', 'Champion'),
  alt('OP07-113_C2', 'OP07-113', 'Roronoa Zoro', 'Regionals Champion Card Set 26-27 Vol.1 (art 2)', NEWS + '2026/03/23/lRhz2xjS0jZ4Qsuy/02_2.webp', 'Champion'),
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
