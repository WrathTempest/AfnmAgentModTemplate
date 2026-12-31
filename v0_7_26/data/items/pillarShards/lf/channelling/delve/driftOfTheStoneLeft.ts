import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/DriftoftheStoneLeft.png';

export const driftOfTheStoneLeft: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 3,
  },
  output: {
    mode: 'flat',
    left: 2,
    top: 3,
    right: 0,
    bottom: 0,
  },
  name: 'Drift of the Stone (Left)',
  description:
    'A simple shard, fit for empowering qither of modest strength. However, given the fitful dregs of qither remaining in a shattered soul it stands as one of the most reliable ways to give it a much-needed boost.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
