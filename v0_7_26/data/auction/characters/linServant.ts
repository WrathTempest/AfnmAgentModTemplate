import { genericWoman7 } from '../../characters/generic/genericWoman7';

import { AuctionCharacter } from '../../../types/auction';

export const auctionLinServant: AuctionCharacter = {
  ...genericWoman7,
  name: 'Servant',
  allegiance: 'Noble Lin',
  condition: undefined,

  funds: {
    min: 19,
    max: 24,
  },
  maxSpend: 0.6,
  minSpend: 0.3,
  opener: {
    none: [
      "This doesn't seem necessary for the Great Lin Family.",
      "I'm not sure this aligns with our family's interests.",
      "I don't think this is what we are looking for.",
      "I'll have to pass on this one, it's not suitable for our family.",
    ],
    low: [
      'There might be some interest from the Great Lin Family.',
      'This could be considered for certain occasions.',
      "I'll make a note of this for further discussion within the family.",
    ],
    medium: [
      'Hmm, this is interesting... It may have value to the Lin Family.',
      'This seems like it could be of interest to our family.',
      'We may consider acquiring this for the Great Lin Family.',
    ],
    high: [
      'This could be valuable to the Great Lin Family!',
      'A worthy find! We should consider obtaining it for our family.',
      "I'll make sure to bring this to the attention of our family elders. It might be essential.",
      "This is a potential addition to the Great Lin Family's possessions!",
    ],
  },
  bowOut: [
    "I'm afraid we'll have to retract our interest.",
    "We won't be continuing our pursuit of this item.",
    "It's exceeding our allocated budget.",
    "We'll have to decline further bidding on this one.",
  ],
  bid: [
    'This would be a fitting addition to the Great Lin Family.',
    'We implore you to consider the Great Lin Family as the rightful owner.',
    'We believe this investment aligns with the interests of the Great Lin Family.',
    "We won't let anyone else outbid us for this. It's for our family.",
    'This is an acquisition the Great Lin Family cannot afford to miss.',
  ],
};
