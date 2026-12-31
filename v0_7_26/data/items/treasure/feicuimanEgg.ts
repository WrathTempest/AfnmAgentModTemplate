import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/feicuimanEgg.png';

export const feicuimanEgg: TreasureItem = {
  kind: 'treasure',
  name: 'Feicuiman Egg',
  description:
    'The unhatched egg of a Feicuiman. A prized item by some tamers, as the insect-beast that hatches from within can be used to control others.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
  valueTier: 5,
};
