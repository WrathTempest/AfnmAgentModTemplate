import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/arcaneLilly.png';

export const arcaneLilly: CraftingItem = {
  kind: 'material',
  name: 'Arcane Lilly',
  description:
    'An incredibly rare flower that blooms only under intense qi conditions, the Arcane Lilly glows with a magical light. It can convert vast amounts of qi into a pure, refined form, making it crucial for high-level elixir refinement, though growing it is a monumental challenge.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};
