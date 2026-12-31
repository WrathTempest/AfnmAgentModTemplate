import { CraftingItem } from '../../../types/item';

import copperiteImg from '../../../assets/item/material/shimmeringCopperite.png';
import deepCopperImg from '../../../assets/item/material/deepCopper.png';

export const shimmeringCopperite: CraftingItem = {
  kind: 'material',
  name: 'Shimmering Copperite',
  description:
    'Sometimes a deep copper vein forms around a pocket of yin energy, and the interaction between the two forms the powerful material known as Copperite. Strong, and allowing qi to surge through it almost without parallel, this material is the reason many frantically dig out every copper vein they discover.',
  icon: copperiteImg,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const deepCopper: CraftingItem = {
  kind: 'material',
  name: 'Deep Copper',
  description:
    'Deep below the surface, qi rages through the earth in great waves from some unknowable source. As it passes through solid rock it changes it, and over time strange and wondrous ores are formed. Deep Copper is one of these qi-created materials.',
  icon: deepCopperImg,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const coppers = [shimmeringCopperite, deepCopper];
