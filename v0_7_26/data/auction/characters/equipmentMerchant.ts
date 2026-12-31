import { genericOldMan3 } from '../../characters/generic/genericOldMan3';

import { AuctionCharacter } from '../../../types/auction';

export const auctionEquipmentMerchant: AuctionCharacter = {
  ...genericOldMan3,
  name: 'Equipment Merchant',
  allegiance: '',
  condition: undefined,

  funds: {
    min: 4,
    max: 9,
  },
  maxSpend: 0.4,
  minSpend: 0,
  opener: {
    none: [
      "I don't think I can use this.",
      'This seems a poor investment.',
      'Ha! What overpriced trash!',
      "I'm not interested.",
    ],
    low: ['This might be useful.', 'I may be able to use this.', 'I could be convinced.'],
    medium: [
      'Interesting...',
      "I think I'll bid on this.",
      'This seems well priced.',
      "I'm interested.",
    ],
    high: ['I need this!', 'What a fantastic deal!', 'I will win this one!', "It's mine!"],
  },
  bowOut: [
    "This is too pricey for me, I'm out.",
    "I'm not going to bid any more.",
    "If I continue, I'll make a loss.",
    "You go ahead, it's no longer worth it.",
  ],
  bid: [
    'Please stand down. I can make the best use of this.',
    'Why would you all need something like this? A merchant like me is best placed to make use of it.',
    'Investing in this is guaranteed to cause you a loss. Its not worth it, trust me.',
    'This is still a worthy investment.',
    'I think I can still turn a profit.',
  ],
};
