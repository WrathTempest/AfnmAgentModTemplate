import type { PillarShardItem } from '../../../../../../types/item';
import westernShardIcon from '../../../../../../assets/item/pillarShard/westernConfluenceShard.png';
import easternShardIcon from '../../../../../../assets/item/pillarShard/easternConfluenceShard.png';
export const westernConfluenceShard: PillarShardItem = {
  kind: 'pillar_shard',
  name: 'Western Confluence Shard',
  description:
    'Formation craft, though modelled after pillars, has advanced far beyond its meta-physical roots. Many of the nodes developed in the art have no matching shard equivalent. As a result, a great many have laboured in an attempt to rectify this deficiency and empower themselves in the process. The Nine Mountain Sect has long been one such entity, and this Confluence shard is the result of much toil, loss, and danger. Originally formed by mining the corrupt qither-slivers from the veins in the Yinying Mine, they are then fused by the mother flame with remnants purchased from the Jade Serpent.',
  icon: westernShardIcon,
  stacks: 1,
  realm: 'pillarCreation',
  rarity: 'transcendent',
  valueTier: 0,
  maxInstances: 3,
  inputs: { bottom: 1, left: 1 },
  output: { mode: 'multiply', left: 0, top: 1, right: 0, bottom: 0 },
  tooltip: 'Combines two adjacent qither beams, adding their power together.',
};

export const easternConfluenceShard: PillarShardItem = {
  ...westernConfluenceShard,
  name: 'Eastern Confluence Shard',
  icon: easternShardIcon,
  inputs: { bottom: 1, right: 1 },
};

export const confluenceShards = [westernConfluenceShard, easternConfluenceShard];
