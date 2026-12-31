import { CraftingItem } from '../../../../types';
import gnarledCrythiaIconAsset from '../../../../assets/item/material/GnarledCrythia.png';

export const gnarledCrythia: CraftingItem = {
  kind: 'material',
  name: 'Gnarled Crythia',
  description:
    'A chilling root herb used within many defensive pills. The freezing effects can be enhanced with qi rich materials resulting in pills sought after for their tremendous life saving potential.',
  icon: gnarledCrythiaIconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'worldShaping',
};
