import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/gravitySilk.png';

export const gravitysilk: CraftingItem = {
  kind: 'material',
  name: 'Gravitysilk',
  description:
    "Ethereal threads spun by qi-mutated spiders dwelling in the chasm's darkest corners. This silk defies normal physics, able to increase or decrease its own weight seemingly at random. Careful treatment is required to bring this behaviour under control, but afterwards this material serves as the core element in a great many crafts.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
  valueTier: 2,
};
