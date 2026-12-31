import { genericOldMan } from '../../characters/generic/genericOldMan';
import image from '../../../assets/npc/yunHaotian.png';

import { AuctionCharacter } from '../../../types/auction';

/** Yun Haotian, Elder of the Heavenly Sword Sect. Life Flourishing tier. */
export const auctionYunHaotian: AuctionCharacter = {
  ...genericOldMan,
  name: 'yunHaotian',
  displayName: 'Yun Haotian',
  allegiance: 'Heavenly Sword',
  image,
  condition: undefined,

  funds: {
    min: 22,
    max: 36,
  },
  maxSpend: 0.8,
  minSpend: 0.3,
  opener: {
    none: [
      'A blunt edge. No.',
      'The Heavenly Sword has no use for this.',
      'Beneath consideration.',
      'Pass.',
    ],
    low: [
      'Adequate. The sect could put it to use.',
      'There is a disciple who might benefit.',
      'Serviceable steel. I will monitor the price.',
    ],
    medium: [
      'Sharp quality. I intend to bid.',
      'The sect would be well served by this.',
      'A worthy acquisition. I will engage.',
    ],
    high: [
      'This meets the standards of the Heavenly Sword. I will claim it.',
      'In forty years of attending auctions, I have seen perhaps three of these.',
      'The sect sent me here for exactly this. I have full authority.',
      'Exceptional. The kind of thing that shapes a disciple into a master.',
    ],
  },
  bowOut: [
    'The Heavenly Sword knows when to sheathe. Withdrawn.',
    'I will inform the sect that the market has shifted. Another approach.',
    'Discipline includes knowing when the price exceeds the value.',
    'Pulled. A blade that costs too much protects nothing.',
  ],
  bid: [
    'The Heavenly Sword Sect does not send an elder to lose.',
    'I have cut through worse than a bidding war.',
    'My sect has stood for centuries. Its treasury reflects that.',
    'I know the worth of a good blade, and I know the worth of this.',
    'Continue if you wish. I have the patience and the funds.',
  ],
};
