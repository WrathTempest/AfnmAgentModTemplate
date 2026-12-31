import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/SaturatedRemnant.png';

export const saturatedRemnant: TrophyItem = {
  kind: 'trophy',
  hint: 'Complete a soul shard delve run of 200 qither or more.',
  name: 'Saturated Remnant',
  description:
    'A delve remnant that came back packed so full of qither its light never dimmed. Recovered from a single soul shard delve run of exceptional intensity, too volatile to refine but valued as a trophy.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  achievementID: 'ACH_SATURATED_REMNANT',
};
