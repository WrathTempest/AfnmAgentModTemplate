import { genericWoman4 } from '../../characters/generic/genericWoman4';

import { AuctionCharacter } from '../../../types/auction';

export const auctionAlchemist: AuctionCharacter = {
  ...genericWoman4,
  name: 'Alchemist',
  allegiance: '',
  condition: undefined,

  funds: {
    min: 3,
    max: 6,
  },
  maxSpend: 0.9,
  minSpend: 0,
  opener: {
    none: [
      "This doesn't pique my interest.",
      "I don't see the value in this.",
      'Interesting, but not for me.',
      "I'll pass on this one.",
    ],
    low: [
      'There might be potential here.',
      'This could be useful in the right hands.',
      'I might consider bidding on this.',
    ],
    medium: [
      'Hmmm, intriguing...',
      'I see some promise in this.',
      'I could use this in my experiments.',
      'This looks like it could be valuable.',
    ],
    high: [
      'This is exactly what I need!',
      'What a marvelous find!',
      "I won't let anyone else have this!",
      "This is essential for my research, I'll take it!",
    ],
  },
  bowOut: [
    "I'm afraid this is beyond my budget.",
    "I won't be bidding any further.",
    "It's getting too expensive for me.",
    "I'll have to step aside for now.",
  ],
  bid: [
    'This is crucial for my work. I must have it!',
    'I implore you to reconsider, this is meant for alchemical pursuits.',
    'As an alchemist, I assure you, this is worth the investment.',
    "I can't let this opportunity slip away.",
    'I believe I can extract great value from this.',
  ],
};
