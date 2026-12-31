import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/Updraft.png';

export const updraft: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'add',
    left: 0,
    top: 2,
    right: 0,
    bottom: 0,
  },
  name: 'Updraft',
  description:
    'Ever more powerful does qither surge the closer to the seventh wall one grows. In retaliation so does the firmament surge, and only a cultivators inner life stands between it and the soul pillar keeping the world standing. For even the slighest crack in that foundation of reality could start the collapse of the cultivator into shards.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
