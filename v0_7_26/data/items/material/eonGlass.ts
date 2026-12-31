import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/eonGlass.png';

export const eonGlass: CraftingItem = {
  kind: 'material',
  name: 'Eon Glass',
  description:
    'This strange substance is made by layering eons of qi over a sliver of cosmic dust, each successive layer congealing over the course of eons. Such a phenomenon seems only to occur in the vast depths of the heavens, and is carried down to the mortal realm by the ravages of the fallen stars.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  valueTier: 3,
};
