import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/xunShardRight.png';

export const greaterXunRightShard: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'add',
    left: 0,
    top: 0,
    right: 2,
    bottom: 0,
  },
  name: 'Greater Xun Shard (Right)',
  description:
    'The rightward partner to the left, with the same sideways grain. Fit to the right of a pillar and the qither follows the channel, bending against the pull of the firmament and gathering reserves a downward cultivator would never build.',
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'lifeFlourishing',
};
