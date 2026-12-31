import { CraftingItem } from '../../../types';
import iconAsset from '../../../assets/item/material/AncientTyphoonCore.png';

export const ancientTyphoonCore: CraftingItem = {
  kind: 'material',
  name: 'Ancient Typhoon Core',
  description:
    'The innermost core of an Ancient Yumao, pulled from beneath layers of dense storm-hardened plumage. The feathers fused around it have taken on a translucent grey, almost pearlescent tint. Qi slowly bleeds from it, creating a faint, swirling aura that fills any room it is in with a breeze.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
