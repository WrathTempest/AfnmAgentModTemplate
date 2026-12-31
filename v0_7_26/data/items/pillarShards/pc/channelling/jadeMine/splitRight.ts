import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/splitRight.png';

export const splitRight: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: 'Splits the qither beam in two.',
  inputs: {
    bottom: 2,
  },
  output: {
    mode: 'multiply',
    left: 0,
    top: 0.5,
    right: 0.5,
    bottom: 0,
  },
  name: 'Fenli Shard (Right)',
  description:
    'Few cultivators ever manage to acquire a qitheric source of any quality, forced instead to rely on shards that allow manipulation of that meagre energy to produce the qither to establish their own pillars. This is one such shard, and the possibility of its discovery keeps many cultivators returning to the jade markets of the Shen Tian Court, hoping to be the one to uncover another.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
