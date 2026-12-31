import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/ResonantCrystalCore.png';

export const resonantCrystalCore: CraftingItem = {
  kind: 'material',
  name: 'Resonant Crystal Core',
  description:
    'The ruins across the Yanshi Yun islands are built in two layers. The most prevalent top layer are built for giants, vaulted ceilings and massive corridors. What is below is smaller, more pristine but formed for regular folk. However, exploring such a place is difficult as beasts infest the upper layers, such as that which this crystal was pulled from.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
