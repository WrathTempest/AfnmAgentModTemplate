import { CraftingItem } from '../../../../types';
import icon from '../../../../assets/item/material/barbedCineria.png';

export const barbedCineria: CraftingItem = {
  kind: 'material',
  name: 'Barbed Cineria',
  description:
    "A smouldering vine with burning white hot barbs along it's length. If one is pricked by one of it's barbs, they find their qi quickening and flowing beyond their control, raging wildly within their meridians.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'worldShaping',
};
