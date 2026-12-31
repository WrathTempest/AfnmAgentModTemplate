import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/firmamentSeed.png';

export const firmamentSeed: CraftingItem = {
  kind: 'material',
  name: 'Firmament Seed',
  description:
    'A hard, dark seed no larger than a thumbnail. Though unassuming in appearance, it is said to contain the essence of the firmament itself, and that its inclusion into a recipe can elevate the final product beyond the limits of mortal craftsmanship. Whether such claims are true are immaterial, as even the chance of such elevation makes it infinitely desired.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
