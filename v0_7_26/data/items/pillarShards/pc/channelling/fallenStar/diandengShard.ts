import { PillarShardItem } from '../../../../../../types';

import icon from '../../../../../../assets/item/pillarShard/diangdengShard.png';

export const diandengShard: PillarShardItem = {
  kind: 'pillar_shard',
  name: 'Diandeng Shard',
  description:
    'It is often considered strange that the firmament is a greater source of qither than the earth itself. Is that, therefore, where people once originated? Little true records exist from the origin times, simply retold stories full of half-truths, myths, and exaggerations.',
  icon,
  stacks: 1,
  tooltip: 'Merge two qither beams together to produce a new beam of strength <num>5</num>.',
  inputs: {
    left: 2,
    right: 2,
  },
  output: {
    mode: 'flat',
    top: 5,
    left: 0,
    right: 0,
    bottom: 0,
  },
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
