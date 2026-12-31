import { CraftingItem } from '../../../../types';
import galverisIconAsset from '../../../../assets/item/material/Galveris.png';

export const galveris: CraftingItem = {
  kind: 'material',
  name: 'Galveris',
  description:
    "A deceivingly simple stalk that reveals none of the shockingly intense qi within it. When separated from it's roots it quickly balloons becoming lightweight and attempts to ride the wind in a last ditch effort for survival.",
  icon: galverisIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
