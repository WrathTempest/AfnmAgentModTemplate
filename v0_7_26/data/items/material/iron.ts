import { CraftingItem } from '../../../types/item';

import coldIronImg from '../../../assets/item/material/coldIron.png';
import ironImg from '../../../assets/item/material/iron.png';
import bloodIronImg from '../../../assets/item/material/bloodIron.png';

export const ironOre: CraftingItem = {
  kind: 'material',
  name: 'Tough Iron Ore',
  description:
    'Simple iron ore, suitable to be crafted into all manner of materials. Due to its abundance, its price tends to stay fairly low.',
  icon: ironImg,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};

export const coldIron: CraftingItem = {
  kind: 'material',
  name: 'Cold Iron',
  description:
    'Iron infused with Yin energy, giving it a chilling feeling and increasing its strength a hundredfold.',
  icon: coldIronImg,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
  valueTier: 3,
};

export const bloodIron: CraftingItem = {
  kind: 'material',
  name: 'Blood Iron',
  description:
    'Iron, tainted and empowered by the blood of the earth. Working it into any form requires an intense bath of qi, and as such manipulating it is not feasible for any crafter below the Qi Condensation realm.',
  icon: bloodIronImg,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const irons = [ironOre, coldIron, bloodIron];
