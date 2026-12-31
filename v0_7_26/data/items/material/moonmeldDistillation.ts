import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/moonmeldDistillation.png';

export const moonmeldDistillation: CraftingItem = {
  kind: 'material',
  name: 'Moonmeld Distillation',
  description:
    'This ethereal liquid is a by-product of refining Ethereal herbs with a Moonlight Petal to stabilize them. The resulting mixture is a powerful qi-enhancer, used in all manner of pills and concoctions.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};
