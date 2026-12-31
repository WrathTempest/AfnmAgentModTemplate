import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/soulvine.png';

export const soulvine: CraftingItem = {
  kind: 'material',
  name: 'Soulvine',
  description:
    'Growing in twisted, knotted clusters, Soulvine is a parasitic plant that draws qi from other nearby flora. While this makes it a nuisance to other crops, its ability to store vast amounts of qi makes it highly useful for crafting spiritual tools.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};
