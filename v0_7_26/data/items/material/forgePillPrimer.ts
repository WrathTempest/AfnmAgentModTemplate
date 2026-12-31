import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/forgePillPrimer.png';

export const forgePillPrimer: CraftingItem = {
  kind: 'material',
  name: 'Forge Pill Primer',
  description:
    'A pill primer condensed from the run-off essence of a crafting cauldron. Though expensive and hard to produce, it is a necessary component for crafting pills that can be used during a craft. As such, many cauldrons contain condensing trays specifically for this purpose.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 3,
};
