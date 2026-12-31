import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/separatorLeft.png';

export const separatorLeft: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: 'Replicates into two weak qither beams.',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'flat',
    left: 1,
    top: 1,
    right: 0,
    bottom: 0,
  },
  name: 'Fenge Shard (Left)',
  description:
    'Though many cultivators reach the realm of Pillar Creation, few ever manage to break beyond its limits. Qitheric sources are exceedingly rare, hotly contested, and often guarded by a lethal guardian. Even once a cultivator has acquired a source, the further painstaking work of expanding their pillar and shaping the qither within is a task that can take centuries.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
