import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/nebulaFern.png';

export const nebulaFern: CraftingItem = {
  kind: 'material',
  name: 'Nebula Fern',
  description:
    'This unique fern draws power from the nebulae that swirl in the night sky, with its leaves constantly shifting in color like the firmament itself.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};
