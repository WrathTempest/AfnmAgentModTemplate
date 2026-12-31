import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/pressureEssenceCrystal.png';

export const pressureEssenceCrystal: CraftingItem = {
  kind: 'material',
  name: 'Pressure Essence Crystal',
  description:
    'An extraordinary crystal formed only in the deepest recesses of the Shugou Chasm. It contains condensed energy of immense pressure, capable of warping physical matter and qi when properly harnessed. Extremely dangerous if mishandled, as it can create localized crushing forces.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
  valueTier: 2,
};

export const crushingEssenceCrystal: CraftingItem = {
  kind: 'material',
  name: 'Crushing Essence Crystal',
  description:
    'An extraordinary crystal formed only in the deepest recesses of the Shugou Chasm. It contains condensed energy of immense pressure, capable of warping physical matter and qi when properly harnessed. Extremely dangerous if mishandled, as it can create localized crushing forces.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  valueTier: 2,
};

export const voidEssenceCrystal: CraftingItem = {
  kind: 'material',
  name: 'Void Essence Crystal',
  description:
    'A crystal found only at the lowest reaches of the Shugou Chasm, where pressure gives way to something stranger. It does not reflect light so much as swallow it, the interior shows a deep, still darkness regardless of the angle. Handling it for too long produces a sensation of falling and a sickening vertigo.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  valueTier: 3,
};
