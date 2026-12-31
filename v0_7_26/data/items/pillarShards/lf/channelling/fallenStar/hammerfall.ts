import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/Hammerfall.png';

export const hammerfall: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    left: 1,
    right: 1,
  },
  output: {
    mode: 'add',
    left: 0,
    top: 3,
    right: 0,
    bottom: 0,
  },
  name: 'Hammerfall',
  description:
    'Power. Thats all that most cultivators ever care about. The ability to crush their enemies, the ability to transcend their limits, their lifespan, and the trappings of mortality. Godhood, in all but name. Maybe that is the source of their inward obsession that only grows as they push onwards until they eventually vanish.',
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'lifeFlourishing',
};
