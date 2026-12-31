import { AuctionCharacterProfile } from '../../../types/auction';
import { genericMan6 } from '../../characters/generic/genericMan6';

/** Auction behaviour and budget for an actual inner disciple selected from SectState. */
export const auctionInnerDiscipleProfile: AuctionCharacterProfile = {
  rank: 'innerDisciple',
  ...genericMan6,
  funds: {
    min: 6,
    max: 12,
  },
  maxSpend: 0.85,
  minSpend: 0.1,
  opener: {
    none: [
      'The sect has better in its stores.',
      'Not what I need right now.',
      'Nothing here for me.',
      'Pass.',
    ],
    low: [
      'Decent. Depends on the price.',
      'Could be useful for the sect trials.',
      'The sect might reimburse me for this.',
    ],
    medium: [
      'Good quality. I want a closer look.',
      'This would give me an edge in the next trial.',
      'The elders would approve of this purchase.',
    ],
    high: [
      'I need this for the sect. I intend to get it.',
      'Worth every stone. This is mine.',
      "I've been searching the markets for months. Here it is.",
      'The sect gave me a stipend for exactly this.',
    ],
  },
  bowOut: [
    'The sect coffers have limits, even for disciples.',
    'I will requisition one through proper channels instead.',
    "Not worth bleeding my stipend dry. There's always next year.",
    'Withdrawn. The price has outgrown its value.',
  ],
  bid: [
    'I trained too hard for my place in the sect to walk away from this.',
    'Years of outer court dues and sect missions paid for these stones. I know what they are worth.',
    'The sect gave me this stipend for a reason. This is it.',
    'A calculated investment. I know what I need.',
    'Still worth it. I am not stopping.',
  ],
};
