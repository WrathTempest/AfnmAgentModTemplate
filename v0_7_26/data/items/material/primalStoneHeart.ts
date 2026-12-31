import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/PrimalStoneHeart.png';

export const primalStoneHeart: CraftingItem = {
  kind: 'material',
  name: 'Primal Stone Heart',
  description:
    'A strangely mutated shard of the material levitating the Yanshi Yun islands, taken from a beast that resides on it. How exactly this material was formed is unknown, but what can be determined is it occured eons ago. Potentially more than ten thousand years. Additonally, scholars have noted that the qi required to do this would have been world shattering, and an explosion that would have reshaped the fabric of reality itself.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
