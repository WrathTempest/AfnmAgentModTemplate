import { CraftingItem } from '../../../../types';
import forsakenLotusIconAsset from '../../../../assets/item/material/ForsakenLotus.png';

export const forsakenLotus: CraftingItem = {
  kind: 'material',
  name: 'Forsaken Lotus',
  description:
    'A beautiful lotus that without protective seals and quick depositing within a spatial ring, wilts and dies mere hours after blossoming, as if forsaken by the world itself.',
  icon: forsakenLotusIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
