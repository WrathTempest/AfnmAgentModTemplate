import { CraftingItem } from '../../../../types';
import icon from '../../../../assets/item/material/burningYtherisBulb.png';

export const burningYtherisBulb: CraftingItem = {
  kind: 'material',
  name: 'Burning Ytheris Bulb',
  description:
    'A bulb of unmatched heat. Burning within a blue flame, harvesting the bulb is a delicate process. Before completion, if at any point the bulb is devoid of the intense burning energy, it will turn to dust in a flash.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
