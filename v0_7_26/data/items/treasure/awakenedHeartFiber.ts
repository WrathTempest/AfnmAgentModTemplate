import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/heartFiber.png';

export const awakenedHeartFiber: TreasureItem = {
  kind: 'treasure',
  name: 'Awakened Heart Fiber',
  description:
    'A length of fiber pulled from a Heart Fiber Construct that has begun to wake. The strand lies warm against the skin and pulses with a slow, steady rhythm, the kind of small movement a sleeping thing makes when it dreams.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  valueTier: 10,
  isCollectible: true,
};
