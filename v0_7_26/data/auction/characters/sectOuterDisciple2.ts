import { AuctionCharacterProfile } from '../../../types/auction';

export const auctionSectOuterDisciple2Profile: AuctionCharacterProfile = {
  rank: 'outerDisciple',
  sex: 'female',
  funds: {
    min: 3,
    max: 8,
  },
  maxSpend: 0.9,
  minSpend: 0,
  opener: {
    none: [
      "This doesn't interest me unless it's for battle.",
      "I don't see the point unless it can aid me in combat.",
      'Not worth my time, unless it enhances my fighting skills.',
      "I'll pass on this one, it's not suited for a warrior like me.",
    ],
    low: [
      'Hmph, there might be some use for this in a skirmish.',
      'I might consider acquiring this if it improves my battle prowess.',
      'This could be handy in a fight, at the right price.',
    ],
    medium: [
      'Interesting... but does it make me stronger in battle?',
      'This seems like it could give me an edge in combat.',
      'I see potential in this for enhancing my fighting abilities.',
    ],
    high: [
      'This could be a valuable asset on the battlefield!',
      'A weapon worthy of my skills! It must be mine!',
      "I'll make sure I acquire this. It's crucial for my victories.",
      'This is a potential game-changer for my fighting style!',
    ],
  },
  bowOut: [
    "I'll have to withdraw my bid. It's not worth it if it doesn't aid my fighting.",
    "I won't be continuing my pursuit of this item. It's not suited for combat.",
    "It's exceeding my allocated budget, but it's not vital for battle.",
    "I'll have to pass on this one. It's not worth the cost for a warrior like me.",
  ],
  bid: [
    'This would greatly enhance my combat skills. I must have it!',
    'I implore you to consider the importance of this item for my fighting abilities.',
    'This investment aligns perfectly with my path of martial prowess.',
    "I won't let anyone else take this from me. It's essential for my victories.",
    'This is an acquisition I cannot afford to miss for my journey as a warrior.',
  ],
};
