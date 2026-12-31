import { CraftingItem } from '../../../types/item';

import lesserIcon from '../../../assets/item/material/lesserFlashBloom.png';

export const lesserFlashBloom: CraftingItem = {
  kind: 'material',
  name: 'Lesser Flash Bloom',
  description:
    'A flower laden with heavy pollen. The slightest spark can ignite the white substance, flaring it to an incandescent brightness.',
  icon: lesserIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
};

export const flashBloom: CraftingItem = {
  kind: 'material',
  name: 'Flash Bloom',
  description:
    'A flower laden with heavy pollen. The slightest spark can ignite the white substance, flaring it to an incandescent brightness.',
  icon: lesserIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const flashBlooms = [lesserFlashBloom, flashBloom];
