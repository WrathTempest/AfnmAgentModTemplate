import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/orichalcumShard.png';

export const orichalcumShard: CraftingItem = {
  kind: 'material',
  name: 'Orichalcum Shard',
  description:
    'A shard of qi-reinforced metal reclaimed from the depths of the Yinying mine. Strangely, to those beneath the Pillar Creation realm this material feels almost mundane. To those who have started forming their soul pillar, however, they can feel a strange resonance with the metal.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
