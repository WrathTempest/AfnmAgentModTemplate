import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/feicuimanChitin.png';

export const feicuimanChitin: TreasureItem = {
  kind: 'treasure',
  name: 'Feicuiman Chitin',
  description:
    'Chitin harvested from a slain Feicuiman. Its shimmering surface retains some of the mesmerizing nature of the beast itself.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  valueTier: 1.5,
};
