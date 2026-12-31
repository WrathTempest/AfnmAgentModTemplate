import { PillarShardItem } from '../../../../../../types';
import icon from '../../../../../../assets/item/pillarShard/tiaofenShard.png';

export const mergeAverage: PillarShardItem = {
  kind: 'pillar_shard',
  name: 'Tiaofen Shard',
  description:
    'Through centuries of concentrated research, the production of the Tiaofen Shard was completed. Due to it not being created from standard materials, the result can only be considered a half success. However, due to its ability to accept and spread qither in a more widespread manner, this shard bloomed in popularity with cultivators trying to utilize it to slowly empower their pillars.',
  icon,
  tooltip:
    'Merges two qither beams together, averaging their power and outputting in two directions.',
  inputs: {
    top: 1,
    left: 1,
  },
  output: {
    mode: 'multiply',
    top: 0,
    left: 0,
    right: 0.5,
    bottom: 0.5,
  },
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
