import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/splitRight.png';

export const greaterFenliRightShard: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 2,
  },
  output: {
    mode: 'multiply',
    left: 0,
    top: 0.6,
    right: 0.6,
    bottom: 0,
  },
  name: 'Greater Fenli Shard (Right)',
  description:
    'Few cultivators ever manage to acquire a qitheric source of any quality, forced instead to rely on shards that allow manipulation of that meagre energy to produce the qither to establish their own pillars. This is one such shard, and the possibility of its discovery keeps many cultivators returning to the jade markets of the Shen Tian Court, hoping to be the one to uncover another.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
