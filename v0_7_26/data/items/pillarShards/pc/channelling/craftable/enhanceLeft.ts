import { PillarShardItem } from '../../../../../../types';
import icon from '../../../../../../assets/item/pillarShard/xunShardLeft.png';

export const enhanceLeft: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: 'Strengthens the qither beam by <num>1</num> and redirects it to the left.',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'add',
    left: 1,
    top: 0,
    right: 0,
    bottom: 0,
  },
  maxInstances: 3,
  name: 'Xun Shard (Left)',
  description:
    'A forged shard that utilizes the empowering crystalline shards cultivators embed in their pillars. The resulting dispersal of that latent energy within, helps reform the shard into one that can redirect and empower qither passed through it.',
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
