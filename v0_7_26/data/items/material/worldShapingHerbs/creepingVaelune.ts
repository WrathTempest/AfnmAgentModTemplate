import { CraftingItem } from '../../../../types';
import icon from '../../../../assets/item/material/creepingVaelune.png';

export const creepingVaelune: CraftingItem = {
  kind: 'material',
  name: 'Creeping Vaelune',
  description:
    'A mass of tangled vines that are extremely weak to any outside influence. Only through intentional introduction of parasitic beings can these vines thrive.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
