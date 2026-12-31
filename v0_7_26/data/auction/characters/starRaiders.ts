import { AuctionCharacter } from '../../../types/auction';
import { starRaiders } from '../../characters/starRaiders/starRaiders';

const opener = {
  none: [
    'Not what I came here for.',
    "Pass. I've seen rarer things pulled from a star.",
    "That won't survive a single impact zone.",
    'Not worth my stones.',
  ],
  low: [
    'Could be useful out in the field.',
    "I've found worse inside a star.",
    'Might be worth picking up.',
  ],
  medium: ['Now that is something.', 'That would hold up in a star.', 'I could use that.'],
  high: [
    'I need that. No question.',
    'That is worth every stone I have.',
    "I'm taking that home tonight.",
    "I've been looking for something like this for three stars.",
  ],
};

const bowOut = [
  "Too rich. I'll earn it back at the next star.",
  'Costs more than a full haul. Stepping back.',
  'Someone else can have it.',
  "I'll find one inside a star for free.",
];

const bid = [
  "I've bled for harder things than outbidding you.",
  'I know what this is worth in the field. Do you?',
  "Name your price. I'll match it.",
  'I came here to buy, not to lose.',
  'One more bid. Whatever it takes.',
];

export const auctionStarRaiders: AuctionCharacter[] = starRaiders.map(
  (raider): AuctionCharacter => ({
    name: raider.name,
    displayName: raider.displayName,
    allegiance: 'Star Raiders',
    image: raider.image,
    funds: {
      min: 10,
      max: 20,
    },
    maxSpend: 0.9,
    minSpend: 0.1,
    opener,
    bowOut,
    bid,
  }),
);
