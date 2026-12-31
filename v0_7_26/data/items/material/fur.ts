import { CraftingItem } from '../../../types/item';

import glisteningFurIcon from '../../../assets/item/material/glisteningFur.png';
import marbledFurIcon from '../../../assets/item/material/marbledFur.png';
import thickFurIcon from '../../../assets/item/material/thickFur.png';
import thinFurIcon from '../../../assets/item/material/thinFur.png';
import vividFurIcon from '../../../assets/item/material/vividFur.png';

export const thinFur: CraftingItem = {
  kind: 'material',
  name: 'Thin Fur',
  description:
    'A tuft of thin fur, harvested from a spirit beast. Can be woven into flexible-yet-tough fabrics, and shimmers with a silken sheen.',
  icon: thinFurIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};

export const thickFur: CraftingItem = {
  kind: 'material',
  name: 'Thick Fur',
  description:
    'A tuft of thick fur, harvested from a spirit beast. Can be woven into flexible-yet-tough fabrics, and shimmers with a silken sheen.',
  icon: thickFurIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const marbledFur: CraftingItem = {
  kind: 'material',
  name: 'Marbled Fur',
  description:
    'A tuft of fur, partially transformed by qi. Can be woven into flexible-yet-tough fabrics, and shimmers with a silken sheen.',
  icon: marbledFurIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const glisteningFur: CraftingItem = {
  kind: 'material',
  name: 'Glistening Fur',
  description:
    'A tuft of fur, glistening with condensed qi. Can be woven into flexible-yet-tough fabrics, and shimmers with a silken sheen.',
  icon: glisteningFurIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'worldShaping',
};

export const vividFur: CraftingItem = {
  kind: 'material',
  name: 'Vivid Fur',
  description:
    'A tuft of fur, shining with vivid qi. Can be woven into flexible-yet-tough fabrics, and shimmers with a silken sheen.',
  icon: vividFurIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const furs = [thinFur, thickFur, marbledFur, vividFur, glisteningFur];
