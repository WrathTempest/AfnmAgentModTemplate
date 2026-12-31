import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/SoulboneSliver.png';

export const soulboneSliver: CraftingItem = {
  kind: 'material',
  name: 'Soulbone Sliver',
  description:
    "A soul shard takes hold only where the world's qi has gathered thickly enough to support it. Power flows into the eldritch shards of another reality, empowering it and eventually causing it to sprout new life into the world. But such a birth is broken, twisted. Mad and hateful, it then charges forth to seek those natural to the world and slay them.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
