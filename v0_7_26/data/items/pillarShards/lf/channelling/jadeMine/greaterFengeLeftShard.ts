import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/separatorLeft.png';

export const greaterFengeLeftShard: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'flat',
    left: 2,
    top: 2,
    right: 0,
    bottom: 0,
  },
  name: 'Greater Fenge Shard (Left)',
  description:
    'Though many cultivators reach the realm of Pillar Creation, few ever manage to break beyond its limits. Qitheric sources are exceedingly rare, hotly contested, and often guarded by a lethal guardian. Even once a cultivator has acquired a source, the further painstaking work of expanding their pillar and shaping the qither within is a task that can take centuries.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
