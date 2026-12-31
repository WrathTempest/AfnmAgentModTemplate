import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/voidLotus.png';

export const voidLotus: CraftingItem = {
  kind: 'material',
  name: 'Void Lotus',
  description:
    'Floating eerily just above the ground, the Void Lotus absorbs all surrounding light and sound, creating a disorienting silence. Its petals are imbued with a discordant qi, capable of disrupting even the strongest of techniques. Only the bravest cultivators attempt to grow this rare lotus.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};
