import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/stablizerSplitter.png';

export const stablizerSplitter: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Gives <num>10</num> stability to the <name>Soul Pillar</name> and produces two new qither beams of power <num>2</num>.',
  inputs: {
    bottom: 3,
  },
  output: {
    mode: 'flat',
    left: 2,
    top: 0,
    right: 2,
    bottom: 0,
  },
  stability: 10,
  name: 'Wendji Shard',
  description:
    "Some shards collected from a Fallen Star exhibit strange properties. They seem partially activated, giving benefits that something of its nature should not. A similarity has been drawn to the shards activated within a living cultivator's soul. This begs the question, however. If the shards fell from above, from which cultivator did they originate?",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
