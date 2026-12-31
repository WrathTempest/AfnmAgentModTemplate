import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/ShroudWeaveCore.png';

export const shroudWeaveCore: CraftingItem = {
  kind: 'material',
  name: 'Shroud Weave Core',
  description:
    'A coil of thread recovered from a Shroud Linghuang, wound around a dense black centre. The outer threads alternate between pale and shadow-dark in close bands, and the whole thing stays cold to the touch regardless of how long it is held.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
