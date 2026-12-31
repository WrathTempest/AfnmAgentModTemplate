import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/Cornerstone.png';

export const cornerstone: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 1,
    left: 1,
  },
  output: {
    mode: 'multiply',
    left: 0,
    top: 0.8,
    right: 0.8,
    bottom: 0,
  },
  name: 'Cornerstone',
  description:
    'The ever growing rain of stars is a constant threat to the world. Those willing to combat such a danger are few and far between, despite the potential rewards. Long life tends to breed conservatism and risk avoidance, and as such those who have spent centuries reaching the strength to fight such threats are also those least likely to do so.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
