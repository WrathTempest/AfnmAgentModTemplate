import { genericMan8 } from '../../characters/generic/genericMan8';

import { AuctionCharacter } from '../../../types/auction';

export const auctionGianAttendent: AuctionCharacter = {
  ...genericMan8,
  name: 'Attendant',
  allegiance: 'Noble Gian',
  condition: undefined,

  funds: {
    min: 19,
    max: 24,
  },
  maxSpend: 0.7,
  minSpend: 0.3,
  opener: {
    none: [
      "This isn't quite suitable for our noble house.",
      "I don't believe this aligns with our needs.",
      "Not something we are interested in, I'm afraid.",
      "I'll have to pass on this one on behalf of our house.",
    ],
    low: [
      'There might be some interest from our house.',
      'This could be considered for the right occasion.',
      "I'll note this down for further consideration.",
    ],
    medium: [
      'Hmm, this is intriguing... It may appeal to our house.',
      'This seems like it could be of interest to our noble family.',
      'We may consider acquiring this for our estate.',
    ],
    high: [
      'This is exactly what our noble house needs!',
      'A splendid find! We must obtain it for our estate.',
      "I'll ensure our house secures this item. It's indispensable.",
      "This is a must-have for our noble family's collection!",
    ],
  },
  bowOut: [
    "I'm afraid we'll have to retract our bid.",
    "We won't be continuing our pursuit of this item.",
    "It's exceeding our budgetary limits.",
    "We'll have to decline further bidding on this one.",
  ],
  bid: [
    'This would be a fine addition to our noble house.',
    'We implore you to consider our noble family as the rightful owner.',
    'We assure you, this investment aligns perfectly with our noble estate.',
    "We won't let anyone else outbid us for this. It's for our noble house.",
    'This is an acquisition our noble family cannot afford to miss.',
  ],
};
