import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/WhisperofthePathRight.png';

export const whisperOfThePathRight: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'flat',
    left: 0,
    top: 0,
    right: 2,
    bottom: 0,
  },
  name: 'Whisper of the Path (Right)',
  description:
    'A simple shard, fit for empowering only the weakest of qither. However, given the fitful dregs of qither remaining in a shattered soul it stands as one of the most reliable ways to give it a much-needed boost.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
