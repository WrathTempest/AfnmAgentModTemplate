import { BreakthroughItem } from '../../../types/item';

import needleIcon from '../../../assets/item/breakthrough/meridianCleansingNeedle.png';
import coreIcon from '../../../assets/item/material/aureateCore.png';

export const meridianCleansingNeedle: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Meridian Cleansing Needle',
  description:
    'A needle infused with the ability to clear the impurities from meridians. Used as part of the Meridian Opening breakthrough to allow qi to flow freely through a cultivators body.',
  icon: needleIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const castellanMeridianCore: BreakthroughItem = {
  kind: 'breakthrough',
  name: "Castellan's Meridian Core",
  description:
    'Thick veins of gold enclose this amber core. Its heat reaches your palm through layers of cloth. With cleansing needles in place, you can consume the core to open your meridians.',
  icon: coreIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const meridianOpening = [meridianCleansingNeedle, castellanMeridianCore];
