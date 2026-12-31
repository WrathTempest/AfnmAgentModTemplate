import type { PillarShardItem } from '../../../../../../types/item';
import icon from '../../../../../../assets/item/pillarShard/twinBoughShard.png';

export const twinBoughShard: PillarShardItem = {
  kind: 'pillar_shard',
  name: 'Twin Bough Shard',
  description:
    'Why exactly the bloom rose is unknown. The ancient texts of the Jade Serpent tell of a time where they mined the Yumai with abandon, pulling from the depths treasures to rival the wealth of any other world power. But such days have long passed. When it was finally discovered in the deep places it spread quickly, a bloom that filled the mines from their very depth and pushed them up and out. Even fleeing their ancient stronghold of Lumen Hollow was not enough for the sect to escape the creeping corruption.',
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
  maxInstances: 1,
  stability: -30,
  inputs: { bottom: 1 },
  output: { mode: 'multiply', left: 1, right: 1, top: 0, bottom: 0 },
  tooltip: 'Receives a qither beam and emits its full power to both sides.',
};
