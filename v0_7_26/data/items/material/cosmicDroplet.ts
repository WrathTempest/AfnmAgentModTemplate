import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/cosmicDroplet.png';

export const cosmicDroplet: CraftingItem = {
  kind: 'material',
  name: 'Cosmic Droplet',
  description:
    'A congealed droplet of pure firmament. How it came to become solid is a mystery, as few have ever returned from exploration of the heavens. Those that do return to land are withdrawn and reticent, their minds wandering and unable to focus on those of the mundane world.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
