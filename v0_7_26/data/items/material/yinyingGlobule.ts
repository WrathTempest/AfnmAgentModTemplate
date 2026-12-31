import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/yinyingGlobule.png';

export const yinyingGlobule: CraftingItem = {
  kind: 'material',
  name: 'Yinying Globule',
  description:
    'A small globule of condensed shadow energy, harvested from the Yinying mine. It is a potent source of power, but is also highly unstable and dangerous to handle.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};
