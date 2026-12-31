import { CraftingItem } from '../../../../types';
import feralEiralisIconAsset from '../../../../assets/item/material/FeralEiralis.png';

export const feralEiralis: CraftingItem = {
  kind: 'material',
  name: 'Feral Eiralis',
  description:
    "An accompanying plant within any location containing qi that has thickened nearly to the point of liquid. It eminates a fierce freezing aura, and has been researched for it's lifelike movements when the qi it's sapping is stolen from it.",
  icon: feralEiralisIconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'worldShaping',
};
