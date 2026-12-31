import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/stormOrb.png';

export const cruiserShot: CraftingItem = {
  kind: 'material',
  name: 'Cruiser Shot',
  description:
    'A dense orb of compressed formation energy, designed to be loaded into the cannons of a Flying Cruiser. When fired, the formations within detonate on impact with devastating force. Keep a good stock on hand.',
  icon: icon,
  stacks: 50,
  rarity: 'empowered',
  realm: 'pillarCreation',
  valueTier: 25,
};
