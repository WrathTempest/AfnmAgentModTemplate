import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/bloomingBrilliance.png';

export const bloomingBrilliance: CraftingItem = {
  kind: 'material',
  name: 'Blooming Brilliance',
  description:
    "A luminescent herb that pulses with a radiant, golden light, said to bloom only during the rare solar zenith when pure yang qi overwhelms the surrounding darkness. When processed into flares, its essence becomes a blazing beacon that can pierce and disperse the creeping, insidious shadows of the dreaded Yinying Mine, offering a momentary sanctuary against the realm's most insidious corrupting forces.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
