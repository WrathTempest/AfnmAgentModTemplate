import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/observatoryTrophy.png';

export const observatoryTrophy: TrophyItem = {
  kind: 'trophy',
  hint: 'Reach a reputation of exalted with the Falling Star Observatory.',
  name: 'Falling Star Observatory Trophy',
  description:
    'A trophy acquired for aiding the Falling Star Observatory until they view you as an exalted personage.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  achievementID: 'ACH_FALLING_STAR_OBSERVATORY',
};
