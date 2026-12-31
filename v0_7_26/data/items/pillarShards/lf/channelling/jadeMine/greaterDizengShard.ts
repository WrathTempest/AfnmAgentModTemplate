import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/dizeng.png';

export const greaterDizengShard: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'flat',
    left: 0,
    top: 4,
    right: 0,
    bottom: 0,
  },
  name: 'Greater Dizeng Shard',
  description:
    "The study of fallen stars has long been a source of fascination, and never more so than during the rule of Lu Bu Lin. There, it was determined that these celestial fragments are torn from another world, as the qither echoes within are alien to those found in our own terrestrial domain. It was this discovery that sparked the celestial emperor's research into the stars, and his eventual departure into the firmament.",
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'lifeFlourishing',
};
