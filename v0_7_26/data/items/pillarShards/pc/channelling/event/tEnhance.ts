import { PillarShardItem } from '../../../../../../types';
import icon from '../../../../../../assets/item/pillarShard/hejinShard.png';

export const tEnhance: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Accepts qither from both sides, splicing them in such a way to get an output slighty higher.',
  inputs: {
    left: 2,
    right: 2,
  },
  output: {
    mode: 'add',
    left: 0,
    top: 0,
    right: 0,
    bottom: 1,
  },
  maxInstances: 3,
  name: 'Hejin Shard',
  description:
    "Due to the overwhelming number of cultivators failing to acquire a qither source powerful enough to sturdy their pillar against the heavens, this shard is highly sought after due to the slight empowering nature it has. Shards such as these are difficult to come by, shards in it of themselves are an oddity and rarity throughout the world, compared to the number of cultivators needing them. To not only be placed within one's soul, but guide qither, and subsequently empower the user's body, it requires an unknown process to finally result in a material such as the shards.",
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
