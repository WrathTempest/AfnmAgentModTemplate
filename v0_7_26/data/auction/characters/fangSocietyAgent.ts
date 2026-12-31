import { genericMan3 } from '../../characters/generic/genericMan3';

import { AuctionCharacter } from '../../../types/auction';

/** An Immortal Fang Society agent on a procurement mission. Core Formation tier and above. */
export const auctionFangSocietyAgent: AuctionCharacter = {
  ...genericMan3,
  name: 'Agent',
  allegiance: 'Immortal Fang',
  condition: undefined,

  funds: {
    min: 8,
    max: 15,
  },
  maxSpend: 0.9,
  minSpend: 0.15,
  opener: {
    none: [
      'Not on my list.',
      'The Society has no use for this.',
      "Doesn't match what I was sent for.",
      'Irrelevant.',
    ],
    low: [
      'Possible secondary acquisition.',
      'The ranking board might value this.',
      'Worth reporting, at minimum.',
    ],
    medium: [
      'This matches an open requisition.',
      'The Society would reward me well for securing this.',
      'A ranked item. I should move on it.',
    ],
    high: [
      'Priority acquisition. I have authorization to spend freely.',
      'This fulfils a standing order from the inner council.',
      'The Society sent me here specifically for something like this.',
      'Rank advancement material. I will not leave without it.',
    ],
  },
  bowOut: [
    'Exceeds my authorized spend. I will file a report.',
    'The Society can pursue other channels.',
    'Mission parameters have limits. This exceeds them.',
    'Withdrawing. The cost-benefit no longer favours procurement.',
  ],
  bid: [
    'I have standing authorization. You do not want to test its limits.',
    'The Immortal Fang Society does not send agents to lose.',
    'Every stone I spend here comes back threefold in rank advancement.',
    'My budget exists for exactly this moment.',
    'The Society remembers who outbids its agents. Bid accordingly.',
  ],
};
