import { genericThug } from '../../characters/generic/genericThug';

import { AuctionCharacter } from '../../../types/auction';

/** An independent treasure hunter who scavenges ruins and wild zones. Core Formation tier and above. */
export const auctionTreasureHunter: AuctionCharacter = {
  ...genericThug,
  name: 'Treasure Hunter',
  allegiance: '',
  condition: undefined,

  funds: {
    min: 6,
    max: 12,
  },
  maxSpend: 0.85,
  minSpend: 0.05,
  opener: {
    none: [
      'Junk. I pull better from ruins.',
      'Not worth the trip here.',
      'Seen a dozen of those rotting in caves.',
      'Pass.',
    ],
    low: [
      'Could flip that for a profit.',
      'Decent. Depends who else wants it.',
      'I know someone who would pay for this.',
    ],
    medium: [
      'Now that is something you do not find in the wild.',
      'Good condition too. I want it.',
      'I have a buyer lined up for something like this.',
    ],
    high: [
      'I spent three months digging through the Wastes looking for one of these.',
      'Whatever it costs. I am not walking out empty-handed.',
      'Do you know how rare this is? I do. That is why I am buying it.',
      'This is the kind of find that pays for the whole season.',
    ],
  },
  bowOut: [
    'Too rich. I will find one in the field instead.',
    'At that price I could fund an expedition and pull two.',
    'Stepping back. The margins are gone.',
    'Someone else can overpay.',
  ],
  bid: [
    'I have crawled through collapsing ruins for less. A bidding war does not scare me.',
    'My stones come from places most of you would not survive. I spend them how I like.',
    'I know what this is worth because I have held one before. Keep bidding.',
    'You are welcome to try. I have been outbid by cave-ins, not by people.',
    'Still worth it. I have done the math.',
  ],
};
