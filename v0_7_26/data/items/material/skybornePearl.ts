import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/skybornePearl.png';

export const skybornePearl: CraftingItem = {
  kind: 'material',
  name: 'Skyborne Pearl',
  description:
    "A crystalline nodule that forms inside the skyborne herb's main stalk at full maturity. Opaque, perfectly spherical, and warm to the touch long after separation from the plant. Though the herb itself is rare, the pearls it produces are even rarer.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
