import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/splitLeft.png';

export const greaterFenliLeftShard: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 2,
  },
  output: {
    mode: 'multiply',
    left: 0.6,
    top: 0.6,
    right: 0,
    bottom: 0,
  },
  name: 'Greater Fenli Shard (Left)',
  description:
    'Qither is the lifeblood of creation, a rare and powerful energy produced by only specific materials. These shards are more powerful than others, as careful application can split the qitheric beam into two parts stronger than their original whole. Where the extra energy comes from is unknown, but it is through this process that the less fortunate can build their pillars to a strength that can challenge the heavens.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
