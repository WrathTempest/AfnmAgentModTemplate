import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/livingMeteor.png';

export const livingMeteor: CraftingItem = {
  kind: 'material',
  name: 'Living Meteor',
  description:
    'A shard of a Xing Kuilei, a heavenly rock still imbued with enough qi to give it a shifting, living appearance. Can be crafted into powerful equipment.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  valueTier: 4,
};
