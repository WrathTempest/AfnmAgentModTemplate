import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/deeppressThorn.png';

export const deeppressThorn: CraftingItem = {
  kind: 'material',
  name: 'Deeppress Thorn',
  description:
    'A stunted plant that grows almost entirely below the soil surface, producing a single upright thorn above ground at maturity. The thorn is cold and dense, resistant to bending even under significant force.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
