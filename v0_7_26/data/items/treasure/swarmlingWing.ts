import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/swarmlingWing.png';

export const swarmlingWing: TreasureItem = {
  kind: 'treasure',
  name: 'Swarmling Wing',
  description:
    'The wing of a swarmling, taken from deep in the very centre of the Heian forest. With delicate handling, the iridescent patterns can be extracted and used to inlay all manner of crafts.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  valueTier: 3,
};
