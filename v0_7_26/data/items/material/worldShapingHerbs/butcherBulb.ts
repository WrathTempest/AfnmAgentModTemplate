import { CraftingItem } from '../../../../types';
import butcherBulbIconAsset from '../../../../assets/item/material/ButcherBulb.png';

export const butcherBulb: CraftingItem = {
  kind: 'material',
  name: 'Butcher Bulb',
  description:
    'The fiery bulb is a highly sought after catalyst to increase the explosive output of what it is infused with. Old studies detail countless failed, and deadly, experiments revolving artefacts. After much bloodshed, success was found in some niche mount recipes.',
  icon: butcherBulbIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
