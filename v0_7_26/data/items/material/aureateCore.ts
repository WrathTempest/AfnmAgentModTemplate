import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/aureateCore.png';

export const aureateCore: CraftingItem = {
  kind: 'material',
  name: 'Aureate Core',
  description:
    'A golden, fist-sized orb of pure, condensed qi from the Goldfist Destroyer. This core resonates with the fundamental energies of the fist arts, amplifying the power of the golden techniques. When integrated into equipment, it can act as an alternative qi source, allowing the construction of some of the most devastating items throughout the land.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 5,
};
