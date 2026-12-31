import { CraftingItem } from '../../../../types';
import auroraShiningBlossomIconAsset from '../../../../assets/item/material/AuroraShiningBlossom.png';

export const auroraShiningBlossom: CraftingItem = {
  kind: 'material',
  name: 'Aurora Shining Blossom',
  description:
    'A beautiful blossom packed with healing medicinal effects. It requires rich soils to fully bloom which reveals colors seldom seem in plant life, typically reserved for the grandeur of the heavens.',
  icon: auroraShiningBlossomIconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'worldShaping',
};
