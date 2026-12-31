import { CraftingItem } from '../../../../types';
import icon from '../../../../assets/item/material/sacredKernel.png';

export const sacredKernel: CraftingItem = {
  kind: 'material',
  name: 'Sacred Kernel',
  description:
    "Named after the ancient cultivator, Li Nux, the resulting kernel seeds are harder than even many of Linghe's metals. It's wonderous properties also blend perfectly with cloth and metal alike, further improving recipes that were previously limited in functionality.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
