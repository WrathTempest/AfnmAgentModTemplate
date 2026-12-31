import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/spiritFlameGrass.png';

export const spiritFlameGrass: CraftingItem = {
  kind: 'material',
  name: 'Spirit Flame Grass',
  description:
    'Though it appears to be ordinary grass, Spirit Flame Grass burns with an intense spiritual flame when exposed to energies of a crafting furnace. This fire does not harm physical objects, but is said to burn away impurities in the soul, making it invaluable for perfecting the most complex of crafts.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};
