import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/WhisperofthePath.png';

export const whisperOfThePathLeft: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'flat',
    left: 2,
    top: 0,
    right: 0,
    bottom: 0,
  },

  name: 'Whisper of the Path (Left)',
  description:
    'A simple shard, fit for empowering only the weakest of qither. However, given the fitful dregs of qither remaining in a shattered soul it stands as one of the most reliable ways to give it a much-needed boost.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
