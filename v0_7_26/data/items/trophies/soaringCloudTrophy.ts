import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/soaringCloudTrophy.png';

export const soaringCloudTrophy: TrophyItem = {
  kind: 'trophy',
  name: 'Soaring Cloud Trophy',
  description:
    'A trophy from the Diao Gian festival in Liang Tiao Village, awarded to those that can land beyond the final marker in the Soaring Cloud challenge.',
  hint: 'Won from the Diao Gian festival in Liang Tiao Village.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  achievementID: 'ACH_SOARING_CLOUD',
};
