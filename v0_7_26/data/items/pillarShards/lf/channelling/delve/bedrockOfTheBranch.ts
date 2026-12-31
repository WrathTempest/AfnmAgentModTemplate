import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/BedrockoftheBranch.png';

export const bedrockOfTheBranch: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 3,
  },
  output: {
    mode: 'flat',
    left: 3,
    top: 0,
    right: 3,
    bottom: 0,
  },
  name: 'Bedrock of the Branch',
  description:
    'It is easy to look at the powers of a Life Flourishing shard and compare it to the meagre outputs of one for Pillar Creation. However, such comparisons often miss a crucial detail. These higher shards are unstable. Corrupted. The only place they have ever been proven to be usable is within the shattered soul of another, where they can do little to harm any more than has already been visited.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
