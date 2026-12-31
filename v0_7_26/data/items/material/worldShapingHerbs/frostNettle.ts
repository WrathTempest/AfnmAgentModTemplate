import { CraftingItem } from '../../../../types';
import frostNettleIconAsset from '../../../../assets/item/material/FrostNettle.png';

export const frostNettle: CraftingItem = {
  kind: 'material',
  name: 'Frost Nettle',
  description:
    "Thorny and weedy, this herb is considered one of the more annoying to cultivate. Not for it's difficulty in growth or sustaining it, but in the intense chilling area it creates alongside it's razor sharp shape.",
  icon: frostNettleIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
