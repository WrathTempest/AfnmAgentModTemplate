import { genericHeavenlySwordWoman } from '../../characters/generic/genericHeavenlySwordWoman';

import { AuctionCharacter } from '../../../types/auction';

/** A Heavenly Sword Sect delegate on procurement duty. Pillar Creation tier and above. */
export const auctionHeavenlySwordDelegate: AuctionCharacter = {
  ...genericHeavenlySwordWoman,
  name: 'Sword Delegate',
  allegiance: 'Heavenly Sword',
  condition: undefined,

  funds: {
    min: 14,
    max: 22,
  },
  maxSpend: 0.85,
  minSpend: 0.15,
  opener: {
    none: ['Dull edge. No.', 'The sect armoury has better.', 'Not worth drawing on.', 'Pass.'],
    low: [
      'Adequate. A junior disciple could use it.',
      'There is some quality in the base material.',
      'I will watch the price.',
    ],
    medium: [
      'Clean work. The sect would put this to good use.',
      'I was sent here to find items like this. Bidding.',
      'The Heavenly Sword standards are high, and this meets them.',
    ],
    high: [
      'Exceptional. The sect master would approve of this.',
      'I will not return empty-handed. This is exactly what I need.',
      'The Heavenly Sword does not settle for second-best.',
      'Quality of this grade goes straight to the inner halls.',
    ],
  },
  bowOut: [
    'The sect budget has a ceiling. I have reached it.',
    'I will report back and recommend a direct commission.',
    'Withdrawn. The sect teaches when to sheathe the blade.',
    'Overpriced. I will find another way.',
  ],
  bid: [
    'The Heavenly Sword Sect sent me with instructions and funds. Both are clear.',
    'I trained under Elder Yun. Persistence is not something I lack.',
    'The sect treasury backs this bid. Think carefully.',
    'A sword delegate does not retreat from what the sect needs.',
    'I know the value. That is why I keep bidding.',
  ],
};
