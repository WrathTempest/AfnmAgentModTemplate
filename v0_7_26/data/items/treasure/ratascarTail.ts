import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/ratascarTail.png';

export const ratascarTail: TreasureItem = {
  kind: 'treasure',
  name: 'Ratascar Tail',
  description:
    'The tail of a Ratascar. Often used in totems around Ratascar habitats, thought to fend off the troublesome beasts.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};
