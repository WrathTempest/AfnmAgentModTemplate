import { CraftingItem } from '../../../types/item';

import goldsandImg from '../../../assets/item/material/goldsand.png';
import dragoneyeGoldImg from '../../../assets/item/material/dragoneyeGold.png';

export const goldsand: CraftingItem = {
  kind: 'material',
  name: 'Goldsand',
  description:
    'The sand recovered from a deep, qi-formed gold vein. For an unknown reason, most of the expanses of these materials crumble immediately upon touch. The resulting sand, however, can still be useful if processed correctly.',
  icon: goldsandImg,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const dragoneyeGold: CraftingItem = {
  kind: 'material',
  name: 'Dragoneye Gold',
  description:
    'One of the few solid chunks of gold recoverable from a gold vein in the depths of the earth. Many say that it resembles the eye of a heavenly dragon, and as such has gained its majestic moniker.',
  icon: dragoneyeGoldImg,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const golds = [goldsand, dragoneyeGold];
