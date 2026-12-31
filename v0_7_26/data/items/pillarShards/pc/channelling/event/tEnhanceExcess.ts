import { PillarShardItem } from '../../../../../../types';
import icon from '../../../../../../assets/item/pillarShard/zengxieShard.png';

export const tEnhanceExcess: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Vastly empowers the qither beam that passes through it. Additionally, excess by-product of the empowerment is released as well.',
  inputs: {
    left: 1,
  },
  output: {
    mode: 'multiply',
    left: 0,
    top: 0.5,
    right: 1.5,
    bottom: 0,
  },
  maxInstances: 1,
  name: 'Zengxie Shard',
  description:
    "A shard that rivals any natural wonder or ingredient. Found barely enough times to be documented, the Zengxie Shard is unlike any shard known to date. Furthermore, the source of this shard is still a mystery due to it's infrequent findings. Once found at the depths of the seas, another deep within the mines of the land. And additionally, its makeup is unlike any of the other shards. Mere mentions of this shard being found can cause bloodbaths between cultivators trying to be the one to harness its unmatched effects.",
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
