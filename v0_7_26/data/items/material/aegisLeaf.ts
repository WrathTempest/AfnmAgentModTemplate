import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/aegisLeaf.png';

export const aegisLeaf: CraftingItem = {
  kind: 'material',
  name: 'Aegis Leaf',
  description:
    "A silvery-green leaf that shimmers with an ethereal protective essence. When carefully distilled, its essence forms the core of legendary defensive elixirs that can turn a cultivator's skin to living armour, capable of repelling both physical and spiritual attacks.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
