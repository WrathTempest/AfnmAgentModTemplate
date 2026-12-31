import { PillarShardItem } from '../../../../../../types';
import icon from '../../../../../../assets/item/pillarShard/junfenShard.png';

export const mergeAverageOpposing: PillarShardItem = {
  kind: 'pillar_shard',
  name: 'Junfen Shard',
  description:
    'Through centuries of concentrated research, the production of the Junfen Shard was completed. Due to it not being created from standard materials, the result can only be considered a half success. However, due to its ability to accept and spread qither in a more widespread manner, this shard bloomed in popularity with cultivators trying to utilize it to slowly empower their pillars.',
  icon,
  tooltip:
    'Merges two qither beams together, averaging their power and outputting in two directions.',
  inputs: {
    left: 1,
    right: 1,
  },
  output: {
    mode: 'multiply',
    top: 0.5,
    left: 0,
    right: 0,
    bottom: 0.5,
  },
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
