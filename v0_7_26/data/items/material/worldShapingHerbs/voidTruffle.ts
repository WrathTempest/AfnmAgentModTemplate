import { CraftingItem } from '../../../../types';
import voidTruffleIconAsset from '../../../../assets/item/material/VoidTruffle.png';

export const voidTruffle: CraftingItem = {
  kind: 'material',
  name: 'Void Truffle',
  description:
    "A predominately wild herb that is ground up to be applied to threads, coating them in it's innate nature. Clothing that can shift like the void is so wonderous that in the era of Dong Tiang, many mortals were scared witless from sightings that could never be explained.",
  icon: voidTruffleIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
