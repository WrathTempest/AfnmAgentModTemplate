import { genericOldMan5 } from '../../characters/generic/genericOldMan5';

import { AuctionCharacter } from '../../../types/auction';

export const auctionForgemaster: AuctionCharacter = {
  ...genericOldMan5,
  name: 'Forgemaster',
  allegiance: '',
  condition: undefined,

  funds: {
    min: 5,
    max: 7,
  },
  maxSpend: 0.6,
  minSpend: 0,
  opener: {
    none: [
      "This doesn't interest me as a forgemaster.",
      "I don't see the use of this for me.",
      "Not what I'm looking for, I'm afraid.",
      "This won't be of much use to me.",
    ],
    low: [
      'Hmmm, there might be potential here.',
      'I might find a use for this in my craft.',
      'I could consider acquiring this for the right price.',
    ],
    medium: [
      'Interesting... this could enhance my work.',
      "This seems practical, I'll consider bidding.",
      'I see potential in this item for forging.',
    ],
    high: [
      'This is perfect for my forge! I must acquire it!',
      'A remarkable piece! I cannot let it slip away.',
      "I'll make sure I win this auction. It's essential for my craft.",
      "This is exactly what I've been searching for!",
    ],
  },
  bowOut: [
    "I'll have to withdraw from this auction.",
    "I won't be continuing my bid on this.",
    "It's becoming too costly for me.",
    "I'll have to pass on this one.",
  ],
  bid: [
    'This is essential for my forging. I must have it!',
    'I urge you to reconsider, this is meant for the forge.',
    'Trust me, as a forgemaster, this is a worthy investment for me.',
    "I won't let anyone else take this from me.",
    'I believe I can create something extraordinary with this.',
  ],
};
