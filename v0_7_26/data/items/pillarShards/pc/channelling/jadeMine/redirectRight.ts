import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/redirectRight.png';

export const redirectRight: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: 'Redirects the input qither to the right.',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'multiply',
    left: 0,
    top: 0,
    right: 1,
    bottom: 0,
  },
  name: 'Zhong Shard (Right)',
  description:
    'Wars have long been fought over qitheric-attuned materials, as they are the only way to create a soul pillar and enter the sixth realm. Reliable sources are slim, with a mere handful of mines across the world reliably producing any of them. Most cultivators are forced to rely on fortuitous encounters or acts of fate to acquire enough to progress, though it is rare for any to be able to do so without real backing.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
