import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/shizheShell.png';

export const shizheShell: TreasureItem = {
  kind: 'treasure',
  name: 'Shizhe Shell',
  description:
    "The shell of a Shizhe Colossus, from deep in the Heian Forest's spirit well. Immensely tough, to the point of being too difficult to craft with, but still prized by many collectors.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  valueTier: 3,
};
