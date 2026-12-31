import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/vesselTrophy.png';

export const vesselTrophy: TrophyItem = {
  kind: 'trophy',
  hint: 'Acquire as a reward from a corrupt Mystical Region.',
  name: 'Vessel Trophy',
  description:
    'A reward recovered from a corrupt Mystical Region. Filled with the shifting, changeable essence of the region, it shimmers with a strange light.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  achievementID: 'ACH_VESSEL',
};
