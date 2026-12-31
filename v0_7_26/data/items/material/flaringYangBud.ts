import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/flaringYangBud.png';

export const flaringYangBud: CraftingItem = {
  kind: 'material',
  name: 'Flaring Yang Bud',
  description:
    'A bud plucked from a Flaring Yang plant. Its surface is hot to the touch, the result of the intense yang energies raging within it.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};
