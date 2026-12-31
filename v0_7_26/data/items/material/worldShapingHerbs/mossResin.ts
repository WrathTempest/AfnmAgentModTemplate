import { CraftingItem } from '../../../../types';
import mossResinIconAsset from '../../../../assets/item/material/MossResin.png';

export const mossResin: CraftingItem = {
  kind: 'material',
  name: 'Moss Resin',
  description:
    "A putrid growth of purple moss often found amongst the vegetation surrounding a bloody battle. During the era of Ru Gong it was the foremost found and used herb. In a time before alchemy it was eaten raw, despite it's toe curling taste.",
  icon: mossResinIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
