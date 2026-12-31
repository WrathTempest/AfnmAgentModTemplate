import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/redirectLeft.png';

export const greaterZhongLeftShard: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'multiply',
    left: 1.2,
    top: 0,
    right: 0,
    bottom: 0,
  },
  name: 'Greater Zhong Shard (Left)',
  description:
    "Few materials are able to interact with qitheric energy, as they lack enough of a qi resonance to be able to enter a cultivator's soul. Those that are, are mainly found deep in the depths of the earth. The mines of the Jade Forest are one such place, the geodes from which are often traded on the gambling markets of the world.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
