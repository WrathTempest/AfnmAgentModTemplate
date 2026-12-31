import { PillarShardItem } from '../../../../../../types';

import icon from '../../../../../../assets/item/pillarShard/enhancer.png';

export const enhancer: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: 'Strengthens the qither beam by <num>1</num>.',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'add',
    left: 0,
    top: 1,
    right: 0,
    bottom: 0,
  },
  maxInstances: 5,
  name: 'Tigao Shard',
  description:
    'What qitheric energy is, and how it interacts with the world, is still a mystery to many. This shard is one of the few that has been discovered to be able to amplify the qitheric energy of a cultivator, and the fact that this is only found on the detritus of a Fallen Star is a worrying testament to what lies beyond in the heavens.',
  icon: icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
