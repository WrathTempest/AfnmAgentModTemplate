import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/SoulMarrow.png';

export const soulMarrow: CraftingItem = {
  kind: 'material',
  name: 'Soul Marrow',
  description:
    "Qi and soul shards share a strange connection. Within, the same qi as the world is present, infusing the soul shard, a cultivator's soul, and the world the same. Here, in this reality, it flows down from the firmament surrounding the world. That then infuses mundane materials and enhances them to be something more. In a soul shard, however, it twists into something deadly.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
