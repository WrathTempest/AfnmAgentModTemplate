import { CraftingItem } from '../../../types/item';

import glisteningHideIcon from '../../../assets/item/material/glisteningHide.png';
import marbledHideIcon from '../../../assets/item/material/marbledHide.png';
import thickHideIcon from '../../../assets/item/material/thickHide.png';
import thinHideIcon from '../../../assets/item/material/thinHide.png';
import vividHideIcon from '../../../assets/item/material/vividHide.png';

export const thinHide: CraftingItem = {
  kind: 'material',
  name: 'Thin Hide',
  description:
    'A thin sheet of hide, skinned from a spirit beast. Has been tanned to form a tough finish.',
  icon: thinHideIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};

export const thickHide: CraftingItem = {
  kind: 'material',
  name: 'Thick Hide',
  description:
    'A thick sheet of hide, skinned from a spirit beast. Has been tanned to form a tough finish.',
  icon: thickHideIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const marbledHide: CraftingItem = {
  kind: 'material',
  name: 'Marbled Hide',
  description:
    'A sheet of hide, skinned from a spirit beast and marbled by the touch of qi. Has been tanned to form a tough finish.',
  icon: marbledHideIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const glisteningHide: CraftingItem = {
  kind: 'material',
  name: 'Glistening Hide',
  description:
    'A sheet of hide, skinned from a spirit beast and glistening with condensed qi. Has been tanned to form a tough finish.',
  icon: glisteningHideIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'worldShaping',
};

export const vividHide: CraftingItem = {
  kind: 'material',
  name: 'Vivid Hide',
  description:
    'A sheet of hide, skinned from a spirit beast and shining with vivid qi. Has been tanned to form an almost impervious finish.',
  icon: vividHideIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const hides = [thinHide, thickHide, marbledHide, vividHide, glisteningHide];
