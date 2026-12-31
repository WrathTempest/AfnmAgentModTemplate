import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/millstoneHerb.png';

export const millstoneHerb: CraftingItem = {
  kind: 'material',
  name: 'Millstone Herb',
  description:
    'A low, broad-leafed herb with leaves the texture of fine pumice. The surface catches and holds dust, and the edges are slightly abrasive against skin. Can be used to grind down powerful spirit beast materials into a dust that can be further refined or utilized in crafting.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
