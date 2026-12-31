import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/xunShardLeft.png';

export const greaterXunLeftShard: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'add',
    left: 2,
    top: 0,
    right: 0,
    bottom: 0,
  },
  name: 'Greater Xun Shard (Left)',
  description:
    'Cool to the touch and heavier than it looks. The grain in the crystal runs sideways, and that is what lets the channel hold. Pulled from the cores of fallen stars, where lateral pressure from the firmament has had years to settle into the material.',
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'lifeFlourishing',
};
