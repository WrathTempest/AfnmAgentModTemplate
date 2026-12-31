import { CraftingItem } from '../../../../types';
import fleshyThalvraIconAsset from '../../../../assets/item/material/FleshyThalvra.png';

export const fleshyThalvra: CraftingItem = {
  kind: 'material',
  name: 'Fleshy Thalvra',
  description:
    "An unassuming grassy herb that thrives solely on the spore propagation from qi rich shrooms. The tiny spore structures are drawn in through semi-intelligent swaying of it's leafy makeup to control the air around it.",
  icon: fleshyThalvraIconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'worldShaping',
};
