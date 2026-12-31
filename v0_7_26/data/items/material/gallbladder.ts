import { CraftingItem } from '../../../types';
import icon from '../../../assets/item/material/gallbladder.png';

export const gallbladder: CraftingItem = {
  kind: 'material',
  name: 'Gallbladder',
  description:
    "A spirit beast's removed gallbladder. Typically removed from snakes, lizards, or dragons for the amazing boons they are believed to grant.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};
