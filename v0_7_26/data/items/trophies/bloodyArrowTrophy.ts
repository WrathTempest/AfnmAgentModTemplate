import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/bloodyArrowTrophy.png';

export const bloodyArrowTrophy: TrophyItem = {
  kind: 'trophy',
  name: 'Bloody Arrow Trophy',
  description:
    'A trophy from the Ru Gong festival in Liang Tiao Village, awarded to those that can guide a blood drop through fifteen hoops in one shot.',
  hint: 'Won from the Ru Gong festival in Liang Tiao Village.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  achievementID: 'ACH_BLOODY_ARROW',
};
