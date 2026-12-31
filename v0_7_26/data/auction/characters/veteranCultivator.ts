import { genericOldMan4 } from '../../characters/generic/genericOldMan4';

import { AuctionCharacter } from '../../../types/auction';

/** An ancient cultivator who has survived centuries. Pillar Creation tier and above. */
export const auctionVeteranCultivator: AuctionCharacter = {
  ...genericOldMan4,
  name: 'Veteran Cultivator',
  allegiance: '',
  condition: undefined,

  funds: {
    min: 14,
    max: 24,
  },
  maxSpend: 0.75,
  minSpend: 0.2,
  opener: {
    none: [
      'I owned something better three centuries ago.',
      'Not worth my attention.',
      'I have seen a thousand of these pass through auction halls.',
      'No.',
    ],
    low: [
      'Adequate for what it is.',
      'I remember when items of this quality were common.',
      'Might save me a trip to the wastes.',
    ],
    medium: [
      'Genuine quality. Rarer than it used to be.',
      'I lost something similar during a tribulation decades ago. I could replace it.',
      'The craftsmanship reminds me of the old masters.',
    ],
    high: [
      'In three hundred years of cultivation I have seen perhaps a handful of these.',
      'I will pay whatever is necessary. I know exactly what this is.',
      'The younger generation does not understand what they are looking at. I do.',
      'This does not come again in a lifetime. Even a long one.',
    ],
  },
  bowOut: [
    'I have waited this long. I can wait longer.',
    'There are other ways to acquire what I need. Patience is a skill the young lack.',
    'The price has crossed into foolishness. I withdraw.',
    'Another century, another auction.',
  ],
  bid: [
    'I have outlived dynasties. I can outlast your wallet.',
    'Three centuries of spirit stone savings. I assure you, I am not the one who runs out first.',
    'Youth bids on impulse. I bid on knowledge. That is why I win.',
    'I recognize what this is because I was alive when the last one was made.',
    'My funds reflect a lifetime of cultivation. Several lifetimes, in truth.',
  ],
};
