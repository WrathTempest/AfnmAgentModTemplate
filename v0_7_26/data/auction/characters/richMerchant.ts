import { genericOldMan2 } from '../../characters/generic/genericOldMan2';

import { AuctionCharacter } from '../../../types/auction';

export const auctionRichMerchant: AuctionCharacter = {
  ...genericOldMan2,
  name: 'Rich Merchant',
  allegiance: '',
  condition: undefined,

  funds: {
    min: 9,
    max: 17,
  },
  maxSpend: 0.9,
  minSpend: 0.4,
  opener: {
    none: [
      "This doesn't quite meet my standards.",
      "I'm not interested in this.",
      "Not worth my attention, I'm afraid.",
      "I'll pass on this one.",
    ],
    low: [
      'Hmm, it could be of some use.',
      'I might consider acquiring this.',
      'There could be some value here, if priced right.',
    ],
    medium: [
      'Interesting... I might bid on this.',
      "This seems reasonable, I'll take a closer look.",
      'I could see this fitting into my collection.',
    ],
    high: [
      'This is exquisite! I must have it!',
      'A truly remarkable find!',
      "I won't let anyone else take this from me!",
      "It's a must-have for my collection!",
    ],
  },
  bowOut: [
    "I'm afraid I'll have to withdraw my bid.",
    "I won't be pursuing this any further.",
    "It's getting too costly for my taste.",
    "I'll have to pass on this one, unfortunately.",
  ],
  bid: [
    "I'll pay any price for this. It's worth it.",
    'You must understand, I simply must have this for my collection.',
    'Money is no object when it comes to acquiring something of this calibre.',
    "I'll outbid anyone for this, mark my words.",
    'This is an investment I cannot afford to miss out on.',
  ],
};
