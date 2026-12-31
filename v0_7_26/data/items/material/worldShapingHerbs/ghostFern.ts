import { CraftingItem } from '../../../../types';
import ghostFernIconAsset from '../../../../assets/item/material/GhostFern.png';

export const ghostFern: CraftingItem = {
  kind: 'material',
  name: 'Ghost Fern',
  description:
    'An ethereal and illusory herb that is the backbone of many of the rare clothing for the untouchable World Shaping elite. When woven into fabric, the resulting cloth can resonate with nearly any energy it receives and amplifying it.',
  icon: ghostFernIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
