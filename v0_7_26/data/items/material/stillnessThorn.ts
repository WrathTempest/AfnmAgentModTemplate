import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/stillnessThorn.png';

export const stillnessThorn: CraftingItem = {
  kind: 'material',
  name: 'Stillness Thorn',
  description:
    "A ghostly white thorn that seems to exist between moments, its surface rippling with an almost imperceptible stillness that defies the natural flow of time and energy. When used in refining, this thorn can extend and stabilize the duration of elixirs and potions, allowing their transformative effects to linger and saturate a cultivator's body with unprecedented precision and longevity.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
