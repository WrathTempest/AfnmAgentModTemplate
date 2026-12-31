import { PillarShardItem } from '../../../../../../types';
import icon from '../../../../../../assets/item/pillarShard/yinxieShard.png';

export const spreadOut: PillarShardItem = {
  kind: 'pillar_shard',
  name: 'Yinxie Shard',
  description:
    "When a cultivator needs to empower a vast expanse within their soul space, the Yinxie shard is always first to come to mind. This shard is a rare instance of lossless conversion, a trait which holds true only on a technicality. Collected from the Jade Forest, this shard is a relatively common find, while maintaining it's low valuation because a cultivator's innate qither is generally too weak to effectively be spread.",
  icon,
  tooltip: 'Accepts a beam of qither, spreading that amount to the remaining directions.',
  stability: -10,
  inputs: {
    bottom: 2,
  },
  output: {
    mode: 'multiply',
    top: 0.3,
    left: 0.3,
    right: 0.3,
    bottom: 0,
  },
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
