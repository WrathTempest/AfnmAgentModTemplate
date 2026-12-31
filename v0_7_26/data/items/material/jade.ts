import { CraftingItem } from '../../../types/item';

import netherJadeImg from '../../../assets/item/material/netherJade.png';
import dragonJadeImg from '../../../assets/item/material/pureDragonJade.png';

export const netherJade: CraftingItem = {
  kind: 'material',
  name: 'Nether Jade',
  description:
    'A piece of jade with exceptional qi affinity, giving it a deep green colour. It is said that staring within for long periods can allow a person to see into the nether world, giving the stone its name.',
  icon: netherJadeImg,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
  valueTier: 3,
};

export const pureDragonJade: CraftingItem = {
  kind: 'material',
  name: 'Pure Dragon Jade',
  description:
    'The purest specimens from a Dragon Jade vein. Said to be the remains of long-dead heavenly dragons that fell during a forgotten war, the majestic qi affinity these gemstones hold suggest that such beasts would have been heaven-shaking foes during their prime.',
  icon: dragonJadeImg,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
  valueTier: 3,
};

export const jades = [netherJade, pureDragonJade];
