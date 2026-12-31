import { PillarShardItem } from '../../../../../types/item';

import icon from '../../../../../assets/item/pillarShard/originFragment.png';

export const originFragment: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Emits <num>9</num> Qither. Additionally emits <num>1</num> Qither in opposing directions.',
  output: {
    mode: 'flat',
    left: 1,
    top: 9,
    right: 1,
    bottom: 0,
  },
  maxInstances: 1,
  name: 'Origin Fragment',
  description:
    'A fragment of something truly fundamental, retrieved from the depths of the Yinying Mine. It feels strangely familiar to the touch, as if you both originated from the same primordial source.',
  icon: icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
  valueTier: 0,
};
