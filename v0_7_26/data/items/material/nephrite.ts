import { CraftingItem } from '../../../types/item';

import oceanNephriteImg from '../../../assets/item/material/oceanNephrite.png';

export const oceanNephrite: CraftingItem = {
  kind: 'material',
  name: 'Ocean Nephrite',
  description:
    'An exceptionally rare gemstone, shimmering with barely contained qi. Its deep blue depths evoke the boundless ocean, and the horrors that lurk within.',
  icon: oceanNephriteImg,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
  valueTier: 6,
};

export const nephrites = [oceanNephrite];
