import { PillarShardItem } from '../../../../../../types';

import icon from '../../../../../../assets/item/pillarShard/gaozeng.png';

export const highEnhancer: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: 'Maximises the power of a qither beam.',
  inputs: {
    bottom: 7,
  },
  output: {
    mode: 'flat',
    left: 0,
    top: 9,
    right: 0,
    bottom: 0,
  },
  maxInstances: 3,
  name: 'Gaozeng Shard',
  description:
    'Why exactly the world has sources of Qither is often questioned. It is the power of the soul, formed within a cultivators core in a metaphysical and untouchable place. Why, then, does such ethereal energy manifest in the physical realm? The search for a link that would explain this discrepancy has been sought for generations, as the answer to this dilemma will surely allow its discoverer to exploit such a finding to rise to untold power.',
  icon: icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
