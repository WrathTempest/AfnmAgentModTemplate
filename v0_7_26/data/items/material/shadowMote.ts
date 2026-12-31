import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/shadowMote.png';

export const shadowMote: CraftingItem = {
  kind: 'material',
  name: 'Shadow Mote',
  description:
    'The remaining fragment of a Yinying shadow beast from deep enough within the mine that the shadows have taken on corporeal form. It maintains a deep connection to the secrets of the world, and items crafted with it are able to withstand even the most raging of qi.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};
