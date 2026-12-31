import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/empoweredMeditator.png';

export const empoweredMeditator: TrophyItem = {
  kind: 'trophy',
  hint: 'Expend at least 30000 spirit stones in a single session of meditation.',
  name: 'Empowered Meditator Trophy',
  description:
    'A trophy gained for extracting a large amount of qi from spirit stones in a single session of meditation.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  achievementID: 'ACH_EMPOWERED_MEDITATOR',
};
