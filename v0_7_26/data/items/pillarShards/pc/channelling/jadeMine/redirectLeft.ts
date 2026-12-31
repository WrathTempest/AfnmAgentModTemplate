import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/redirectLeft.png';

export const redirectLeft: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: 'Redirects the input qither to the left.',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'multiply',
    left: 1,
    top: 0,
    right: 0,
    bottom: 0,
  },
  name: 'Zhong Shard (Left)',
  description:
    "Few materials are able to interact with qitheric energy, as they lack enough of a qi resonance to be able to enter a cultivator's soul. Those that are, are mainly found deep in the depths of the earth. The mines of the Jade Forest are one such place, the geodes from which are often traded on the gambling markets of the world.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
