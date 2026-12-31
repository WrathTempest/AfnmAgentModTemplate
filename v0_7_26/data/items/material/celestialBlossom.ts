import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/celestialBlossom.png';

export const celestialBlossom: CraftingItem = {
  kind: 'material',
  name: 'Celestial Blossom',
  description:
    'A radiant bloom that glows with the soft light of the stars. Celestial Blossoms are attuned to the flow of yin qi, giving them healing properties. However, harvesting them too soon can destabilize the flow of energy, causing the plant to wither instantly.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};
