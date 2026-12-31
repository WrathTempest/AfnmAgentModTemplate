import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/burningblood.png';

export const burningBlood: CraftingItem = {
  kind: 'material',
  name: 'Burning Blood',
  description:
    'A congealed mass of blood. Tempering near the Bifang Crane corpse has made this blood very beneficial for empowering equipment.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  valueTier: 4,
};
