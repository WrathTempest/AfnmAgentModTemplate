import image from '../../../assets/npc/xieGian.png';
import { AuctionCharacter } from '../../../types/auction';

/** Xie Gian, Patriarch of Noble House Gian. Life Flourishing tier. */
export const auctionXieGian: AuctionCharacter = {
  name: 'Xie Gian',
  allegiance: 'Noble Gian',
  image: image,
  funds: {
    min: 30,
    max: 50,
  },
  maxSpend: 0.9,
  minSpend: 0.3,
  opener: {
    none: [
      'Disappointing.',
      'The Gian vaults hold a hundred of these.',
      'I did not come here for trinkets.',
      'Next.',
    ],
    low: [
      'Passable. I will see where the bidding goes.',
      'My daughter could find a use for this.',
      'There may be political value in acquiring it.',
    ],
    medium: [
      'Now this has some weight to it.',
      'A useful piece. I intend to have it.',
      'Several of my plans could benefit from this.',
    ],
    high: [
      'This is why I attend in person.',
      'I will have it. The cost is irrelevant.',
      'A piece of genuine consequence. Name your starting price.',
      'Exactly what I need. Nobody in this hall can outspend me.',
    ],
  },
  bowOut: [
    'I have other means of acquiring what I need.',
    'The price has crossed from investment into vanity. Let someone else be vain.',
    'I will simply have one commissioned.',
    'Withdrawn. Not because I cannot afford it.',
  ],
  bid: [
    'You are bidding against the Gian treasury. I trust you understand what that means.',
    'I built an empire on knowing what things are worth. This is worth it.',
    'Continue if you wish. My resources do not run out before yours.',
    'Every stone I spend here returns tenfold in influence.',
    'The patriarch of Noble Gian does not lose auctions.',
  ],
};
