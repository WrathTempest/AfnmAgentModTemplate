import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/strikingDragonTrophy.png';

export const strikingDragonTrophy: TrophyItem = {
  kind: 'trophy',
  name: 'Striking Dragon Trophy',
  description:
    'A trophy from the Ying Meihua festival in Liang Tiao Village, awarded to those that can fell all three Striking Dragon dummies in one strike.',
  hint: 'Won from the Ying Meihua festival in Liang Tiao Village.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  achievementID: 'ACH_STRIKING_DRAGON',
};
