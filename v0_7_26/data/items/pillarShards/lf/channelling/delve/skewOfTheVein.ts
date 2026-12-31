import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/SkewoftheVein.png';

export const skewOfTheVein: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'multiply',
    left: 1.5,
    top: 0,
    right: 1.5,
    bottom: 0,
  },
  name: 'Skew of the Vein',
  description:
    'Immensely powerful, this shard channels energy with unparalleled precision, allowing an explosion of qither unrivalled in any other shard. It is strange, therefore, that more stories of it have not emerged over the long years.',
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'lifeFlourishing',
};
