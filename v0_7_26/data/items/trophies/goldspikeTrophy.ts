import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/goldspikeTrophy.png';

export const goldspikeTrophy: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat a Goldwalker Alpha+ in the Meridian Opening Late strata of the Yinying Mine.',
  name: 'Goldspike Trophy',
  description:
    'An especially beautiful shard of a Goldwalker, reclaimed from the remains of a greatly empowered specimen of the beast in the depths of the Yinying Mine.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  achievementID: 'ACH_GOLDSPIKE',
};
