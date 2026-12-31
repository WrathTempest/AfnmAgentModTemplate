import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/jadeiteNugget.png';

export const jadeiteNugget: CraftingItem = {
  kind: 'material',
  name: 'Jadeite Nugget',
  description:
    'A small nugget of stable qi-infused jade. Simple and easy to use in a craft, it is often used to shape powerful reagents that can be inserted into any recipe.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
