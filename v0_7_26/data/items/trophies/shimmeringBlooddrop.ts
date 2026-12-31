import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/shimmeringBlooddrop.png';

export const shimmeringBlooddrop: TrophyItem = {
  kind: 'trophy',
  hint: 'Acquire from the Bone Pile.',
  name: 'Shimmering Blood Drop',
  description:
    'A shimmering blood drop, recovered from the body of a condemned corpse in the depths of the Bone Pile.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  achievementID: 'ACH_SHIMMERING_BLOOD_DROP',
};
