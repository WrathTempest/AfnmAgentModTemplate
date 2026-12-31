import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/latticeRoot.png';

export const latticeRoot: CraftingItem = {
  kind: 'material',
  name: 'Lattice Root',
  description:
    'A root system that grows in geometric intersections rather than branching freely, its joints forming repeating angular patterns when excavated whole. Its tight structure allows for recipes that compress and condense materials, forcing what would normally be a loose collection of components into a single, unified mass.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
