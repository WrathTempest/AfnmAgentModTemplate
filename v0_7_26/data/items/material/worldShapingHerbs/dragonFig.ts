import { CraftingItem } from '../../../../types';
import dragonFigIconAsset from '../../../../assets/item/material/DragonFig.png';

export const dragonFig: CraftingItem = {
  kind: 'material',
  name: 'Dragon Fig',
  description:
    'A fleshy fruit that grows best in humid environments. The blazing energy needed to cultivate these fruits are condensed to an intense degree, which results in equally intense items after processing.',
  icon: dragonFigIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
