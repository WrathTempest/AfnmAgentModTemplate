import image from '../../../assets/npc/JadeSerpentInnerDisciple.png';
import { AuctionCharacter } from '../../../types/auction';

/** A Jade Serpent Sect Core Disciple buying gear for the forest perimeter. Pillar Creation tier. */
export const auctionJadeSerpentCoreDisciple: AuctionCharacter = {
  name: 'Jade Serpent Core Disciple',
  displayName: 'Core Disciple',
  allegiance: 'Jade Serpent Sect',
  image: image,
  funds: {
    min: 13,
    max: 21,
  },
  maxSpend: 0.85,
  minSpend: 0.15,
  opener: {
    none: [
      'The forest would chew through that in a week.',
      'Brittle. It would not last one sweep of the canopy.',
      'The sect armoury stocks better.',
      'Pass.',
    ],
    low: [
      'Solid enough. An Outer Disciple could carry it on watch.',
      'It would hold up on the perimeter for a season.',
      'I will keep an eye on the price.',
    ],
    medium: [
      'Good steel. An edge like that drops a Bloom-touched beast clean.',
      'The sect can put this to work on the line. Bidding.',
      'This would earn its keep in the deep workings.',
    ],
    high: [
      'This is what I was sent for. I am not leaving without it.',
      'A blade this good is worth a year of perimeter duty.',
      'The line needs this more than the sect needs my caution.',
      'I will empty the purse before I let this go.',
    ],
  },
  bowOut: [
    'The sect purse has a floor. I have hit it.',
    'I will requisition one through the Pavilion contract instead.',
    'Withdrawn. The perimeter holds without it.',
    'Too steep. The Bloom will not wait while I argue the price.',
  ],
  bid: [
    'I walk the Jade Forest perimeter. Outlasting you is the easy part of my week.',
    'Every stone here was earned holding the line at Yu Mai. I know what it buys.',
    'The sect treasury backs this bid. Raise again and find out.',
    'I have stared down worse than a bidding war in the deep tunnels.',
    'One more. The forest taught me patience.',
  ],
};
