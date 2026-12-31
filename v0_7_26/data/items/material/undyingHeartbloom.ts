import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/undyingHeartbloom.png';

export const undyingHeartbloom: CraftingItem = {
  kind: 'material',
  name: 'Undying Heartbloom',
  description:
    'A small flower whose petals hold their color and structure indefinitely after bloom, neither wilting nor drying. A single plant produces only a handful over its full lifespan. It is said that consuming one can grant unlimited vitality, though the truth of this claim is difficult to verify given the rarity of the herb and the fact that those who are able to cultivate its secrets are few.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
