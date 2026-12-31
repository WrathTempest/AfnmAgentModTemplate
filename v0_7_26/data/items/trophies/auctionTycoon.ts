import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/auctionTycoon.png';

export const auctionTycoon: TrophyItem = {
  kind: 'trophy',
  hint: 'Purchase at least 10 items in a single auction.',
  name: 'Auction Tycoon Trophy',
  description:
    'A trophy awarded for dominating a visit to the Chenmai Auction, buying the vast majority of the items sold.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  achievementID: 'ACH_AUCTION_TYCOON',
};
