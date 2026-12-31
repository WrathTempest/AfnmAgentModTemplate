import { CraftingItem } from '../../../../types';
import orvetthIconAsset from '../../../../assets/item/material/Orvetth.png';

export const orvetth: CraftingItem = {
  kind: 'material',
  name: 'Orvetth',
  description:
    "A very difficult herb to cultivate as it's requirements stump many a cultivator. It's growth relies heavily on blazing hot elements, but through it's life cycle it continuously freezes it's surroundings. Cleverly utilizing that freezing qi, or overpowering it with further flaming elements, are the key to cultivating this herb.",
  icon: orvetthIconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'worldShaping',
};
