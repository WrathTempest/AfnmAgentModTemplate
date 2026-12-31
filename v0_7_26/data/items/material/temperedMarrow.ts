import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/TemperedMarrow.png';

export const temperedMarrow: CraftingItem = {
  kind: 'material',
  name: 'Tempered Marrow Drop',
  description:
    'A rare product produced by the enigmatic Chenmai Auction House. The origin of this viscous fluid a closely kept secret by the organisation, as they use it to entice people into their great organised tournaments. The recipes that can be produced from this are also secret, with many swearing they can be formed into pills that can enhance the body and soul. As a result, it attracts droves every year who compete to earn even one.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  valueTier: 10,
  sectServiceCostMultiplier: 2,
  sectServiceDurationMultiplier: 2,
};
