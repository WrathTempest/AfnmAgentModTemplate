import { CraftingItem } from '../../../types/item';

import lesserShuiBlossomIcon from '../../../assets/item/material/lesserShuiBlossom.png';

export const lesserShuiBlossom: CraftingItem = {
  kind: 'material',
  name: 'Lesser Shui Blossom',
  description: 'The blossom of the Shui plant. It can greatly aid natural healing.',
  icon: lesserShuiBlossomIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};

export const shuiBlossom: CraftingItem = {
  kind: 'material',
  name: 'Shui Blossom',
  description: 'The blossom of the Shui plant. It can greatly aid natural healing.',
  icon: lesserShuiBlossomIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const shuiBlossoms = [lesserShuiBlossom, shuiBlossom];
