import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/ghoulClaw.png';

export const ghoulClaw: TreasureItem = {
  kind: 'treasure',
  name: 'Ghoul Claw',
  description:
    'The claw of a ghoul formed from corrupted qi and ancient remains. The material is too corrosive to be used in crafting, yet some collectors seek these rarities out nonetheless.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};
