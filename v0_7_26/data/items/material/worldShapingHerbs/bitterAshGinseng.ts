import { CraftingItem } from '../../../../types';
import bitterAshGinsengIconAsset from '../../../../assets/item/material/BitterAshGinseng.png';

export const bitterAshGinseng: CraftingItem = {
  kind: 'material',
  name: 'Bitter Ash Ginseng',
  description:
    'An ashey grey ginseng that relies on assistive herbs to continue to ripen. By infusing the broken down ginseng into the materials of your mount it becomes far more streamlined and qi efficient, assuming it can handle the influx of energy.',
  icon: bitterAshGinsengIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
