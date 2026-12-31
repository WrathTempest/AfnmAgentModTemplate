import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/resonantCrystalFragment.png';

export const resonantCrystalFragment: CraftingItem = {
  kind: 'material',
  name: 'Resonant Crystal Fragment',
  description:
    'The parallels between firmament beasts and those natural to our world are many. The key, however, lies in the differences. Where they tear at our reality, forcing the foreign qi they carry out to taint our world, instead beasts like the Oscillator resonate with their environs. Though dangerous, they are part of the natural order, the qi they carry simply cycling back into the air and to the earth. However, as no young of the beasts are ever found, it is still difficult to prove they are of different origins.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
