import { CraftingItem } from '../../../../types';
import icon from '../../../../assets/item/material/sevenRingedCap.png';

export const sevenRingedCap: CraftingItem = {
  kind: 'material',
  name: 'Seven Ringed Cap',
  description:
    "A fungus that is easily identified by its perfectly spaced rings. Each ring appears after a hundred days, and it's full medicine effect appears only when all seven rings are present, the source of it's name.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
