import { CraftingItem } from '../../../../types';
import roreviaHuskIconAsset from '../../../../assets/item/material/RoreviaHusk.png';

export const roreviaHusk: CraftingItem = {
  kind: 'material',
  name: 'Rorevia Husk',
  description:
    'Native to the most remote and intense areas of the Wastelands, this herb thrives off burning energies. Furthermore, those same energies are quelled and softened, working as an exceptional herb for field management.',
  icon: roreviaHuskIconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'worldShaping',
};
