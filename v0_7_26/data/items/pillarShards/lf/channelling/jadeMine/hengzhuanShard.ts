import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/HengzhuanShard.png';

export const hengzhuanShard: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    top: 2,
    bottom: 2,
  },
  output: {
    mode: 'flat',
    left: 3,
    top: 0,
    right: 3,
    bottom: 0,
  },
  name: 'Hengzhuan Shard',
  description:
    'The shards pulled from the jade mine are strange. Unlike those falling from the skies, they are more rigid. Devoid of the twisted chaos that makes the heavens-shards so flexible. Still, a careful user can manipulate these to the same heights of power as even the rarest that came from above.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
