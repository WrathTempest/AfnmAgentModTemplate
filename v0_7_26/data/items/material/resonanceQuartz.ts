import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/resonanceQuartz.png';

export const resonanceQuartz: CraftingItem = {
  kind: 'material',
  name: 'Resonance Quartz',
  description:
    'Crystalline formations that resonate with the qi currents of the Shugou Chasm. When struck, they emit a haunting tone that some say guides a cultivator to overcome their own mental flaws.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};
