import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/trueflameOrchid.png';

export const trueflameOrchid: CraftingItem = {
  kind: 'material',
  name: 'Trueflame Orchid',
  description:
    'Despite its delicate and serene appearance, this small flower is host to an intense storm of yang qi. Careless handling can leave a harvester with debilitating burns, so protective equipment is a requirement for anyone who wishes to grow these.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
  valueTier: 3,
};
