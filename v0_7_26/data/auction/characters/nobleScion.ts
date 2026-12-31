import { genericWoman6 } from '../../characters/generic/genericWoman6';

import { AuctionCharacter } from '../../../types/auction';

/** A young scion of one of the noble houses, spending family money. Pillar Creation tier. */
export const auctionNobleScion: AuctionCharacter = {
  ...genericWoman6,
  name: 'Noble Scion',
  allegiance: 'Noble Gian',
  condition: undefined,

  funds: {
    min: 16,
    max: 24,
  },
  maxSpend: 0.9,
  minSpend: 0.15,
  opener: {
    none: [
      'Dreadful. Take it away.',
      'Father would be embarrassed if I brought that home.',
      'I have nicer things on my dresser.',
      'No.',
    ],
    low: [
      'It has a certain charm, I suppose.',
      'Not bad. Let me see where the price settles.',
      'I could give this to someone as a gift. Maybe.',
    ],
    medium: [
      'Oh, this is lovely. I want it.',
      'The family would approve. I am going for it.',
      'Finally, something worth attending this auction for.',
    ],
    high: [
      'This is exquisite. I do not care what it costs.',
      'The house gave me a budget and I intend to use every stone of it on this.',
      'Nobody else is getting this. My family name should tell you why.',
      'I have been looking for something like this all season.',
    ],
  },
  bowOut: [
    'Fine. I will ask Father to have one sourced privately.',
    'The family coffers are deep, but not bottomless.',
    'I know when something has become a bad deal.',
    'You can have it. I will find something rarer.',
  ],
  bid: [
    'My family has held seats in Shen Tian Court for generations. Our budget is not your concern.',
    'I am spending house money and the house told me to spend it well. This qualifies.',
    'You clearly do not know whose daughter you are bidding against.',
    'Keep raising. I have more where this came from.',
    'The noble houses do not raise children who lose.',
  ],
};
