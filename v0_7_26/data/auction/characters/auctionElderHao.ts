import { genericOldMan3 } from '../../characters/generic/genericOldMan3';

import { AuctionCharacter } from '../../../types/auction';

/** Elder Hao, senior elder of Noble House Lin. Life Flourishing tier. */
export const auctionElderHao: AuctionCharacter = {
  ...genericOldMan3,
  name: 'elderHao',
  displayName: 'Elder Hao',
  allegiance: 'Noble Lin',
  condition: undefined,

  funds: {
    min: 20,
    max: 34,
  },
  maxSpend: 0.8,
  minSpend: 0.25,
  opener: {
    none: [
      'The House has no need for this.',
      'Below the standards of Noble Lin.',
      'I will not bring that before the council.',
      'Pass.',
    ],
    low: [
      'There may be an application within the house training grounds.',
      'A minor acquisition. I will consider it.',
      'The younger generation might find this useful.',
    ],
    medium: [
      'This aligns with a standing house requisition.',
      'The celestial resonance is genuine. I want it.',
      'The council would approve this expenditure without debate.',
    ],
    high: [
      'On behalf of Noble Lin, I am claiming this. The house requires it.',
      'I have sat on the Lin council for decades. This is worth every stone.',
      'The celestial tradition demands materials of this quality. I will secure them.',
      'Lu Bu Lin built this house on excellence. I will not settle for less.',
    ],
  },
  bowOut: [
    'I will recommend the council pursue alternative procurement.',
    'The house treasury can absorb much, but not waste. Withdrawn.',
    'Noble Lin has other avenues. I will explore them.',
    'A measured retreat. The council will understand.',
  ],
  bid: [
    'I speak for the Lin council. The resources behind me are not trivial.',
    'Noble Lin has governed since the age of the progenitors. Our treasury reflects that history.',
    'I did not earn my seat on the council by losing acquisitions.',
    'The celestial tradition is expensive to maintain. The house accepts that cost.',
    'A Lin elder does not posture. When I bid, I mean it.',
  ],
};
