import { CraftingItem } from '../../../../types';
import jadeWhiskerIconAsset from '../../../../assets/item/material/JadeWhisker.png';

export const jadeWhisker: CraftingItem = {
  kind: 'material',
  name: 'Jade Whisker',
  description:
    'A soft and gentle herb to touch, but appearance wise it closely resembles fine strands of jade. Visibly textured and rough looking, it grows low and close to the ground, causing this herb to be overlooked by many ignorant disciples.',
  icon: jadeWhiskerIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
