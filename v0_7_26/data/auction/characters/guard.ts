import { AuctionCharacter } from '../../../types/auction';
import { shenHendaGuard } from '../../characters/shenHendaGuard';

export const auctionGuard: AuctionCharacter = {
  name: 'Guard',
  allegiance: '',
  image: shenHendaGuard.image,
  funds: {
    min: 3,
    max: 6,
  },
  maxSpend: 0.5,
  minSpend: 0,
  opener: {
    none: [
      "This doesn't seem relevant to my duties as a guard.",
      "I don't see how this would aid me in protecting the city.",
      "Not what I'm looking for, I'm afraid.",
      "I'll pass on this one, it's not suitable for a city guard like me.",
    ],
    low: [
      'There might be some utility in this for maintaining order.',
      'I might consider acquiring this for city patrols.',
      'This could be useful for ensuring the safety of the city, at the right price.',
    ],
    medium: [
      'Hmm, this is intriguing... It may have its uses in law enforcement.',
      'This seems like it could help maintain peace and order.',
      'I see value in this item for protecting the citizens of the city.',
    ],
    high: [
      'This could be a valuable asset for city defence!',
      'A promising tool for upholding justice! It must be obtained for the city guard.',
      "I'll make sure I acquire this item. It's essential for maintaining order.",
      "This is a potential asset for ensuring the safety of the city's inhabitants!",
    ],
  },
  bowOut: [
    "I'll have to withdraw my bid. It's not worth it if it doesn't aid my duties as a guard.",
    "I won't be continuing my bid on this. It's not suited for city defence.",
    "It's exceeding my allocated budget, but it's not vital for my duties.",
    "I'll have to pass on this one. It's not worth the cost for a city guard like me.",
  ],
  bid: [
    'This would greatly aid in my duties as a guard. I must have it!',
    'I implore you to consider the importance of this item for city defence.',
    'This investment aligns perfectly with my role in protecting the city.',
    "I won't let anyone else take this from me. It's crucial for maintaining order.",
    'This is an acquisition I cannot afford to miss for my duty as a city guard.',
  ],
};
