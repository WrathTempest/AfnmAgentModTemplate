import { genericOldMan3 } from '../../characters/generic/genericOldMan3';

import { AuctionCharacter } from '../../../types/auction';

/** A procurement official from Shen Tian Court. Pillar Creation tier and above. */
export const auctionCourtOfficial: AuctionCharacter = {
  ...genericOldMan3,
  name: 'Procurement Official',
  allegiance: 'Shen Tian Court',
  condition: undefined,

  funds: {
    min: 18,
    max: 28,
  },
  maxSpend: 0.7,
  minSpend: 0.25,
  opener: {
    none: [
      'The Court has no requisition for this.',
      'Outside the scope of my procurement authority.',
      'This does not meet the standards of the Court treasury.',
      'Declined. Next item.',
    ],
    low: [
      'A minor addition to the Court reserves, perhaps.',
      'I could file this under discretionary procurement.',
      'The archives might find a use for it.',
    ],
    medium: [
      'This falls within an active Court requisition.',
      'Several departments have requested materials of this grade.',
      'The Court would benefit. I will engage.',
    ],
    high: [
      'The Court has been seeking this for some time. I have full authorization.',
      'This is a priority procurement item. I will not be outbid.',
      'Scholar Lingzhi himself requested materials of this nature.',
      'The weight of Shen Tian Court is behind this bid.',
    ],
  },
  bowOut: [
    'The Court budget for this auction has been exceeded. Filing a supplementary request.',
    'I will recommend the Court acquire through alternative channels.',
    'Authorization withdrawn at this price point.',
    'The expenditure no longer aligns with the Court mandate.',
  ],
  bid: [
    'You are bidding against the treasury of Shen Tian Court. Consider your position.',
    'My authorization comes from the court administrators. It is substantial.',
    'The Court does not attend auctions for sport.',
    'Official procurement. The funds are allocated and approved.',
    'I will file the final expenditure report after I win.',
  ],
};
