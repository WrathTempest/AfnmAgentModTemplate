import { AuctionCharacterProfile } from '../../../types/auction';

export const auctionSectOuterDiscipleProfile: AuctionCharacterProfile = {
  rank: 'outerDisciple',
  sex: 'male',
  funds: {
    min: 3,
    max: 8,
  },
  maxSpend: 0.9,
  minSpend: 0,
  opener: {
    none: [
      "This doesn't seem relevant to my training.",
      "I don't believe this aligns with our sect's teachings.",
      "I'm not interested in this, I'm afraid.",
      "I'll pass on this one, it's not suitable for my cultivation.",
    ],
    low: [
      'There might be some utility in this for my practice.',
      'I might consider acquiring this for supplementary training.',
      'This could be beneficial for my cultivation, at the right price.',
    ],
    medium: [
      'Hmm, this is intriguing... It may aid my progress.',
      'This seems like it could enhance my cultivation techniques.',
      "We may consider acquiring this for the sect's benefit.",
    ],
    high: [
      'This could significantly improve my cultivation!',
      'A promising discovery! It must be obtained for my training.',
      "I'll ensure I acquire this item. It's essential for my cultivation.",
      "This is a potential asset for the sect's advancement!",
    ],
  },
  bowOut: [
    "I'll have to withdraw my interest from this auction.",
    "I won't be continuing my pursuit of this item.",
    "It's exceeding my allocated budget.",
    "I'll have to pass on this one, unfortunately.",
  ],
  bid: [
    'This would greatly benefit my training. I must have it!',
    'I implore you to consider the importance of this item for my cultivation.',
    'This investment aligns perfectly with my path of cultivation.',
    "I won't let anyone else take this from me. It's crucial for my progress.",
    'This is an acquisition I cannot afford to miss for my cultivation journey.',
  ],
};
