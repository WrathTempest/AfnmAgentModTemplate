import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/WovenShardCore.png';

export const wovenShardCore: CraftingItem = {
  kind: 'material',
  name: 'Woven Shard Core',
  description:
    'A knot of hardened thread and crystallised qi taken from a Vaultbreaker Linghuang. Made of an ever repeating fractal pattern, the closer one looks the more detail emerges. Historically this has been of particular note to scholars, as it is said that because the patterns repeat infinitely small that the inverse is also true, and that they therefore represent what qi looks like on a fundamental level.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
