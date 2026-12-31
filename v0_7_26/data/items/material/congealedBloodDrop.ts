import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/congealedBloodDrop.png';

export const congealedBloodDrop: CraftingItem = {
  kind: 'material',
  name: 'Congealed Blood Drop',
  description:
    'A drop of qi-saturated blood, held together by the furious echo of a long-deceased cultivator. A critical component in the synthesis of powerful equipment, these droplets have resisted all attempts of production in a controlled environment. Thus, the best source remains braving the dangerous and ghost-infested gravesites of cultivators.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};
