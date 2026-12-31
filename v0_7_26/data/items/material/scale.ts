import { CraftingItem } from '../../../types/item';

import glisteningScaleIcon from '../../../assets/item/material/glisteningScale.png';
import hardScaleIcon from '../../../assets/item/material/hardScale.png';
import marbledScaleIcon from '../../../assets/item/material/marbledScale.png';
import smallScaleIcon from '../../../assets/item/material/smallScale.png';
import vividScaleIcon from '../../../assets/item/material/vividScale.png';

export const smallScale: CraftingItem = {
  kind: 'material',
  name: 'Small Scale',
  description: 'A small scale from a spirit beast. Harder than steel, and perfect for crafting.',
  icon: smallScaleIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};

export const hardScale: CraftingItem = {
  kind: 'material',
  name: 'Hard Scale',
  description:
    'A hard scale from a spirit beast. Its tough surface makes it hard to craft with, but the protection it offers is unparalleled.',
  icon: hardScaleIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const marbledScale: CraftingItem = {
  kind: 'material',
  name: 'Marbled Scale',
  description:
    'A scale from a spirit beast, marbled by qi. Its tough surface makes it hard to craft with, but the protection it offers is unparalleled.',
  icon: marbledScaleIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const glisteningScale: CraftingItem = {
  kind: 'material',
  name: 'Glistening Scale',
  description:
    'A scale from a spirit beast, glistening with condensed qi. Its tough surface makes it hard to craft with, but the protection it offers is unparalleled.',
  icon: glisteningScaleIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'worldShaping',
};

export const vividScale: CraftingItem = {
  kind: 'material',
  name: 'Vivid Scale',
  description:
    'A scale from a spirit beast, shining with vivid qi. Its tough surface makes it hard to craft with, but the protection it offers is unparalleled.',
  icon: vividScaleIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const scales = [smallScale, hardScale, marbledScale, vividScale, glisteningScale];
