import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/crushingBlossomTrophy.png';

export const crushingBlossomTrophy: TrophyItem = {
  kind: 'trophy',
  name: 'Crushing Blossom Trophy',
  description:
    'A trophy from the Dong Tiang festival in Liang Tiao Village, awarded to those that can impart enough force to a blossom to raise the scales to their max.',
  hint: 'Won from the Dong Tiang festival in Liang Tiao Village.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  achievementID: 'ACH_CRUSHING_BLOSSOM',
};
