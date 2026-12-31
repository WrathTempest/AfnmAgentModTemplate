import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/TempestPlumeCore.png';

export const tempestPlumeCore: CraftingItem = {
  kind: 'material',
  name: 'Tempest Plume Core',
  description:
    'Pulled from the breast of a Tempest Yumao. Power crackles across its surface, a lingering echo of the lightning storms it wielded in life. It is said that when one of these beasts descend to earth the storms it brings can wipe out whole cities, and so the Gian always mobilise their entire might any time even the slightest mention of one is heard.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
