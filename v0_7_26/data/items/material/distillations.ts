import { CraftingItem } from '../../../types';

import fleshweavingDistillationIcon from '../../../assets/item/material/fleshweavingDistillation.png';
import aegisDistillationIcon from '../../../assets/item/material/aegisDistillation.png';
import furyDistillationIcon from '../../../assets/item/material/furyDistillation.png';

export const fleshweavingDistillation: CraftingItem = {
  kind: 'material',
  name: 'Flesh-Weaving Distillation',
  description:
    'A distillation of the energies of the Flesh-Weaving Sprout. The originals powerfully regenerative properties have been refined and concentrated, allowing for the creation of pills that can mend even the most grievous of injuries.',
  icon: fleshweavingDistillationIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const aegisDistillation: CraftingItem = {
  kind: 'material',
  name: 'Aegis Distillation',
  description:
    "A distillation of the energies of the Aegis Leaf. A sip of this fluid will turn a cultivator's body and blood directly into an unmoving armour, resulting in a quick and agonizing death. This, however, serves as the perfect base for the creation of powerful defensive pills.",
  icon: aegisDistillationIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const furyDistillation: CraftingItem = {
  kind: 'material',
  name: 'Fury Distillation',
  description:
    'A distillation of the energies of the Divine Fury Lotus. The energies raging within are too powerful to be consumed directly, but when refined into a pill, they can grant a cultivator the strength of a hundred beasts.',
  icon: furyDistillationIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const distillations = [fleshweavingDistillation, aegisDistillation, furyDistillation];
