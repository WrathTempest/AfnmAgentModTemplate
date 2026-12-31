import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/fallenStarshard.png';

export const fallenStarshard: CraftingItem = {
  kind: 'material',
  name: 'Fallen Starshard',
  description:
    'The destruction a falling star causes, and the beasts it unleashes, is an existential threat to those who live beneath the heavens. However, such danger also offers great power to those who can harvest it. This is a sliver of a fragment of a faded star, and yet it still blazes with intense power.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  valueTier: 3,
};
