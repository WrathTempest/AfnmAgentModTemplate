import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/bulgingShadowCore.png';

export const bulgingShadowCore: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat a Yinying Fury Alpha+ in the Qi Condensation Late strata of the Yinying Mine.',
  name: 'Bulging Shadow Core',
  description:
    'A core extracting from an especially powerful Yinying Fury. It pulses with qi, almost to the point of rupturing, making it useless for crafting but still a valuable trophy.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  achievementID: 'ACH_BULGING_SHADOW_CORE',
};
