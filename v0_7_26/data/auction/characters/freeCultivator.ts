import { AuctionCharacter } from '../../../types/auction';
import { freeCultivatorI } from '../../characters/freeCultivators/freeCultivatorI';

export const auctionFreeCultivator: AuctionCharacter = {
  name: 'Free Cultivator',
  allegiance: '',
  image: freeCultivatorI.image,
  funds: {
    min: 3,
    max: 8,
  },
  maxSpend: 0.9,
  minSpend: 0,
  opener: {
    none: [
      "This doesn't particularly catch my interest.",
      "I don't feel strongly about this item.",
      "Not exactly what I am looking for, I'm afraid.",
      "I'll pass on this one, it doesn't resonate with me.",
    ],
    low: [
      'There might be some potential here.',
      'This could be useful on my journey.',
      "I'll consider acquiring this if the price is right.",
    ],
    medium: [
      'Hmm, this is intriguing... It may have its uses.',
      'This seems like it could come in handy.',
      'I see value in this item for my travels.',
    ],
    high: [
      'This could be a valuable addition to my cultivation!',
      'A promising discovery! It could aid me on my path.',
      "I'll ensure I acquire this item. It's essential for my journey.",
      'This is a potential asset for my cultivation and travels!',
    ],
  },
  bowOut: [
    "I'll have to withdraw from this auction.",
    "I won't be continuing my bid on this.",
    "It's exceeding my allocated budget.",
    "I'll have to pass on this one, it's not worth the cost for me.",
  ],
  bid: [
    'This would greatly benefit my cultivation. I must have it!',
    'I implore you to consider the importance of this item for my journey.',
    'This investment aligns perfectly with my path of cultivation.',
    "I won't let anyone else take this from me. It's crucial for my progress.",
    'This is an acquisition I cannot afford to miss for my journey.',
  ],
};
