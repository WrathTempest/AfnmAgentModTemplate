import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/arcWisp.png';

export const arcWisp: CraftingItem = {
  kind: 'material',
  name: 'Arc Wisp',
  description:
    'An brilliant, crackling wisp of cloud energy captured from the Stormheart Tempest. A spark of ever-discharging lightning flickers within this strange, ghost substance. However, such power is as unstable as it is beautiful, and the slightest mishandling can lead to catastrophic consequences.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 5,
};
