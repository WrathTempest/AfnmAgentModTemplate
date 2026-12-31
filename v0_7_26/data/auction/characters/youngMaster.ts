import { genericMan5 } from '../../characters/generic/genericMan5';

import { AuctionCharacter } from '../../../types/auction';

export const auctionYoungMaster: AuctionCharacter = {
  ...genericMan5,
  name: 'Young Master',
  allegiance: '',
  condition: undefined,

  funds: {
    min: 7,
    max: 17,
  },
  maxSpend: 0.6,
  minSpend: 0.3,
  opener: {
    none: [
      "This doesn't meet my standards.",
      "I don't see the value in this.",
      "Not worth my time, I'm afraid.",
      "I'll pass on this one, it's beneath me.",
    ],
    low: [
      'Hmph, there might be some use for this.',
      'I might consider acquiring this for a servant.',
      "I'll entertain the idea of acquiring this, for the right price.",
    ],
    medium: [
      'Interesting... but is it worthy of me?',
      "This seems somewhat intriguing, I'll give it some thought.",
      'I could see this fitting into my collection, perhaps.',
    ],
    high: [
      'This is adequate, but only just.',
      'A passable find. I may consider it.',
      "I'll take it, though it's not entirely satisfying.",
      "It's mine, though it's hardly worth the effort.",
    ],
  },
  bowOut: [
    "This isn't worth my time or money.",
    "I've lost interest. I'm out.",
    "It's not worth bidding further.",
    "This is beneath me. I'm done here.",
  ],
  bid: [
    'I suppose I could add this to my collection.',
    "I'll take it, but only because no one else seems interested.",
    "I'll bid just to assert my dominance.",
    "Fine, I'll take it. But don't think I'm impressed.",
    "I'll take it, if only to prove I can.",
  ],
};
