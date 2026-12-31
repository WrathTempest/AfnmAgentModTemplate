import { CraftingItem } from '../../../types/item';

import hardBoneIcon from '../../../assets/item/material/hardBone.png';
import marbledBoneIcon from '../../../assets/item/material/marbledBone.png';
import smallBoneIcon from '../../../assets/item/material/smallBone.png';
import vividBoneIcon from '../../../assets/item/material/vividBone.png';

export const smallBone: CraftingItem = {
  kind: 'material',
  name: 'Small Bone',
  description:
    'A small bone from a spirit beast. Tough and with good qi conductivity, it is a common material in many crafts.',
  icon: smallBoneIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};

export const hardBone: CraftingItem = {
  kind: 'material',
  name: 'Hard Bone',
  description:
    'A qi-hardened bone from a spirit beast. Tough and with excellent qi conductivity, it is a common material in many crafts.',
  icon: hardBoneIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const marbledBone: CraftingItem = {
  kind: 'material',
  name: 'Marbled Bone',
  description:
    'A bone from a spirit beast, marbled with partially-qi transformed material. Unyielding and with phenomenal qi conductivity, it is a common material in many crafts.',
  icon: marbledBoneIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const vividBone: CraftingItem = {
  kind: 'material',
  name: 'Vivid Bone',
  description:
    'A bone from a Life Flourishing spirit beast, flushed through with dense qi. The surface is warm and slightly yielding under pressure before snapping back. Its internal structure has begun transforming, with bright striations running the length of the shaft.',
  icon: vividBoneIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const bones = [smallBone, hardBone, marbledBone, vividBone];
