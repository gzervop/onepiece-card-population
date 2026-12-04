// "Did you know?" facts. Each one is checked against the linked source; cardId opens that card on the site.
export interface Fact { text: string; cardId?: string; source?: { label: string; url: string } }

const EN = 'https://en.onepiece-cardgame.com/events/'
export const facts: Fact[] = [
  { text: 'The very first Championship World Final (Championship 2023) was played at Makuhari Messe in Japan on March 3, 2024, and won by GuanRong from Malaysia. The 1st place prize was the gold OP05-119 Luffy.',
    cardId: 'OP05-119_wf23-1st', source: { label: 'Gamer Braves', url: 'https://gamerbraves.com/?p=176269' } },
  { text: 'The Championship 2024 World Final (March 2025) was won by "Abo" from China with a Black Lucci deck, beating a Japanese player\'s Red Shanks in the final. The prize: the gold OP07-109 Luffy.',
    cardId: 'OP07-109_wf24-1st', source: { label: 'SNKRDUNK Magazine', url: 'https://snkrdunk.com/en/magazine/?p=428065' } },
  { text: 'Wasinha became the first player from Thailand to win a World Final, taking the Championship 25-26 title in March 2026 with Black Imu. The 1st Place Trophy Card is numbered 001/001, so only one copy exists.',
    cardId: 'WF25_1st', source: { label: 'Thairath', url: 'https://en.thairath.co.th/sport/others/2920604' } },
  { text: 'The first Treasure Cup Top 64 card ever given in English was the ST01-006 Tony Tony.Chopper alt-art, at the February 2023 Treasure Cups.',
    cardId: 'ST01-006_tc23', source: { label: 'Official event page', url: EN + '2023/officialevents/treasure_cup_february.php' } },
  { text: 'The ST01-001 Luffy serial card is numbered out of only 700. The first copies went to the Top 2 of the online Deck Limited Battles in October and November 2022, before the game had even launched in English.',
    cardId: 'ST01-001_serial', source: { label: 'Official event page', url: EN + '2022/officialevents/deck_limited_battles.php' } },
  { text: 'The OP12-020 Zoro serial card has the smallest print run of the serial cards on this site: just 600 copies.',
    cardId: 'OP12-020_serial', source: { label: 'Official Finals 25-26 Season 2 page', url: EN + '2025/championship/finals_season2.php' } },
  { text: 'The EB02-006 Yamato serial card has the biggest print run of any serial card here: 5,000 copies. It is given both on prize walls and at Extra Grand Battles.',
    cardId: 'EB02-006_serial', source: { label: 'Official Finals 26-27 Season 1 side event page', url: EN + 'Finals-2026s1-side.html' } },
  { text: 'The earliest English winner card is the Silver Foil P-001 Luffy from the Super Pre-Release Event in late September 2022. Every player got the regular P-001; only the store winner got the foil.',
    cardId: 'P-001_spr22', source: { label: 'Official event page', url: EN + '2022/officialevents/super_pre-release.php' } },
  { text: 'At the 3on3 Cup 2023, teams of three played at 12 venues, and every player on the top two teams also got a serial-numbered card, so each venue gave out six.',
    cardId: 'ST01-006_3on3-win', source: { label: 'Official event page', url: EN + '2023/3on3/' } },
  { text: 'ONE PIECE DAY in Dallas (March 8 and 9, 2025) was so big that each day was split into several Regionals. This site counts 4 per day, 8 in total, each with its own prize ladder.',
    source: { label: 'Official event page', url: EN + '2025/championship/offline_regional_season1.php' } },
  { text: 'Heroines Battle Vol.2 (November to December 2026) only allows Heroines Leader cards: 25 leaders such as Belo Betty, Nico Robin and Nami. The winner gets the EB03-006 Nami Winner version.',
    cardId: 'EB03-006_hb2', source: { label: 'Official event page', url: EN + 'heroines-battle-vol2.html' } },
  { text: 'Big sale: an English gold OP05-119 Luffy from the Championship 2023 World Final, graded CGC Pristine 10, sold for $315,600 at Alt on December 4, 2025. This English gold copy was never handed out at the event.',
    cardId: 'OP05-119_wf23-1st', source: { label: 'CGC', url: 'https://www.cgccards.com/news/article/14751/record-one-piece-promo/' } },
  { text: 'Big sale: a Korean ST01-001 Luffy serial card, numbered #001 of only 77, sold at Goldin for $440,420 in May 2026, billed as the highest public sale of any One Piece card. The English version is numbered out of 700.',
    cardId: 'ST01-001_serial', source: { label: 'Sports Illustrated', url: 'https://www.si.com/collectibles/one-piece-hype-train-rolling-another-record-sale' } },
  { text: 'Big sale: a PSA 10 ST21-015 Zoro 1st Place Trophy Card from the Championship 25-26 Finals sold for $130,000 on eBay. A PSA 10 2nd Place copy went for $35,100.',
    cardId: 'ST21-015_1st', source: { label: 'The Spike', url: 'https://www.thespike.gg/card-rips/most-valuable-cards/one-piece' } },
]
