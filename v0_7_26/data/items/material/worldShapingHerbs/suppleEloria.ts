import { CraftingItem } from '../../../../types';
import icon from '../../../../assets/item/material/suppleEloria.png';

export const suppleEloria: CraftingItem = {
  kind: 'material',
  name: 'Supple Eloria',
  description:
    "A twin leaved herb of exceptionally hot nature. Nearby crops wither and dry out in it's presence, and itself requires carefully cultivated land to even grow in.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'worldShaping',
};
