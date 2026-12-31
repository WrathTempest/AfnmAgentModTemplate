import { CraftingItem } from '../../../../types';
import caselisseIconAsset from '../../../../assets/item/material/Caselisse.png';

export const caselisse: CraftingItem = {
  kind: 'material',
  name: 'Caselisse',
  description:
    "A ruthless plant within the herb world. It greedily devours the richest qi from wherever it is planted, imbibing it's surroundings with a deathly, rotten qi over it's life cycle.",
  icon: caselisseIconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'worldShaping',
};
