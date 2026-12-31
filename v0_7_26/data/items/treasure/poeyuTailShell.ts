import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/poeyuTailShell.png';

export const poeyuTailShell: TreasureItem = {
  kind: 'treasure',
  name: 'Poeyu Tail Shell',
  description:
    'The tail shell of a Poeyu. Too small to be of any use in crafting, but the spectacular colour gives it a market with discerning collectors.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};
