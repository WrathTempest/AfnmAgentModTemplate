import { genericAlchemistGirl } from '../../characters/generic/genericAlchemistGirl';

import { AuctionCharacter } from '../../../types/auction';

/** A Celadon Flame Brewers guild member. Selective and precise. Core Formation tier and above. */
export const auctionCeladonBrewer: AuctionCharacter = {
  ...genericAlchemistGirl,
  name: 'Flame Tender',
  allegiance: 'Celadon Flame',
  condition: undefined,

  funds: {
    min: 7,
    max: 14,
  },
  maxSpend: 0.8,
  minSpend: 0.1,
  opener: {
    none: [
      'No alchemical application.',
      "Can't refine anything useful from that.",
      'The guild would laugh if I brought this back.',
      'Pointless for my work.',
    ],
    low: [
      'Trace reagent potential. Marginal.',
      'The commission board might have a use for this.',
      'Possible if the price stays reasonable.',
    ],
    medium: [
      'Good purity. The Celadon Flame could work with this.',
      'Refinement potential is genuine. I want it.',
      'A Flame Token or two might come of this.',
    ],
    high: [
      'Sublime base material. The guild would promote me for this alone.',
      'I have been searching three commissions for something of this grade.',
      'Worth every stone. The refinement yield would be extraordinary.',
      'If this passes through the Celadon Flame, the result would shake the market.',
    ],
  },
  bowOut: [
    'The margin vanishes at this price. I will source it on commission.',
    'Guild funds are not infinite. Stepping down.',
    'At this cost I could brew something better from raw ingredients.',
    'The yield no longer justifies the expenditure.',
  ],
  bid: [
    'An alchemist knows value better than any merchant. This is worth it.',
    'I have refined materials for decades. Trust me when I say this is rare.',
    'The Celadon Flame Brewers did not send a Flame Tender to watch.',
    'My guild stipend exists for acquisitions of this calibre.',
    'Consider what I can make from this. That is why I keep bidding.',
  ],
};
