import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/caojingLeaf.png';

export const caojingLeaf: TreasureItem = {
  kind: 'treasure',
  name: 'Caojing Leaf',
  description:
    'The softest leaf from the back of a Caojing. When processed, and then brewed in water, this rare delicacy is said to have the most exquisite flavours of all the teas available in the Qi Condensation realm.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};
