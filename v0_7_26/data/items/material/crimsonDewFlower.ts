import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/crimsonDewFlower.png';

export const crimsonDewFlower: CraftingItem = {
  kind: 'material',
  name: 'Crimson Dew Flower',
  description:
    'This dark red flower is often covered in a thin layer of dew that resembles blood. Its potent qi makes it dangerous to cultivate, but when processed correctly, it can greatly enhance the power of blood-based techniques and boost physical strength.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};
