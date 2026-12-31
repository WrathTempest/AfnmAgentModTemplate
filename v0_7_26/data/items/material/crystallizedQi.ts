import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/crystallizedQi.png';

export const crystallizedQi: CraftingItem = {
  kind: 'material',
  name: 'Crystallized Qi',
  description: `A fiercely guarded shard of crystallized Qi. Its usage is crucial for empowering the magics in artefacts.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  valueTier: 4,
};
