import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/AncientPlumeCore.png';

export const ancientPlumeCore: CraftingItem = {
  kind: 'material',
  name: 'Ancient Plume Core',
  description:
    'Pulled from the deepest part of a Crowned Yumao. The feathers at its centre spiral inward in a pattern that twists the eyes and makes it difficult to look at. The beasts this is carved from is deadly, so few of these cores ever make it to a market and even fewer to the hands of a crafter.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
