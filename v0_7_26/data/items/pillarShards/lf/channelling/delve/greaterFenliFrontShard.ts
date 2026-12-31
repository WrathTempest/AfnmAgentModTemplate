import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/tSplitter.png';

export const greaterFenliFrontShard: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 2,
  },
  output: {
    mode: 'multiply',
    left: 0.6,
    top: 0,
    right: 0.6,
    bottom: 0,
  },
  name: 'Greater Fenli Shard (Front)',
  description:
    "A cultivator's soul pillar is formed of three things. Qi, to energise and swell its form. Qither, provided by a primordial source, to give it life. And shards, to absorb the qitheric energy and give the eventual world its shape. A fraction of this energy then reflects back into the cultivator, empowering their body to far beyond the mere mundanes they were before.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
