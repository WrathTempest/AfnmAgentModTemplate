import { AuctionCharacter } from '../../../types/auction';
import { freeCultivatorI } from '../../characters/freeCultivators/freeCultivatorI';

export const auctionFreeCultivator2: AuctionCharacter = {
  name: 'Free Cultivator',
  allegiance: '',
  image: freeCultivatorI.image,
  funds: {
    min: 3,
    max: 8,
  },
  maxSpend: 0.8,
  minSpend: 0,
  opener: {
    none: [
      "This doesn't interest me unless it aids in battle.",
      "I don't see the value in this unless it's for fighting.",
      'Not worth my time unless it makes me stronger.',
      "I'll pass on this one, it's not suited for my aggressive style.",
    ],
    low: [
      'Hmph, there might be some use for this in combat.',
      'I might consider acquiring this if it enhances my fighting skills.',
      'This could be handy in a brawl, at the right price.',
    ],
    medium: [
      'Interesting... but does it make me more powerful in battle?',
      'This seems like it could give me an edge in combat.',
      'I see potential in this for enhancing my aggressive abilities.',
    ],
    high: [
      'This could be a valuable asset in a fight!',
      'A weapon worthy of my skills! It must be mine!',
      "I'll make sure I acquire this. It's crucial for my victories.",
      'This is a potential game-changer for my fighting style!',
    ],
  },
  bowOut: [
    "I'll have to withdraw my bid. It's not worth it if it doesn't aid my aggression.",
    "I won't be continuing my pursuit of this item. It's not suited for battle.",
    "It's exceeding my allocated budget, but it's not vital for fighting.",
    "I'll have to pass on this one. It's not worth the cost for a brawler like me.",
  ],
  bid: [
    'This would greatly enhance my combat skills. I must have it!',
    'This investment aligns perfectly with my path of martial prowess.',
    "I won't let anyone else take this from me. It's essential for my victories.",
    'This is an acquisition I cannot afford to miss for my journey as a fighter.',
  ],
};
