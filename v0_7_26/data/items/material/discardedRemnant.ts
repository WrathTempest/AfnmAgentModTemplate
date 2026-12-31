import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/discardedRemnant.png';

export const discardedRemnant: CraftingItem = {
  kind: 'material',
  name: 'Discarded Remnant',
  description:
    'The faded remains of an item or artefact, discarded from the Shen Henda in the sky. What this once was is unknown, but the power still lingering within it speak to the extravagant power it once held.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};
