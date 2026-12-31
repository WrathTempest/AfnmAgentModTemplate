import { CraftingItem } from '../../../../types';
import nineVeinedMandrakeIconAsset from '../../../../assets/item/material/NineVeinedMandrake.png';

export const nineVeinedMandrake: CraftingItem = {
  kind: 'material',
  name: 'Nine Veined Mandrake',
  description:
    'Interlocking veins criss cross throughout this herb. Only after absorbing life energy for over a year does it finally ripen.',
  icon: nineVeinedMandrakeIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
