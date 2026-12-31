import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/Confluence.png';

export const confluence: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    left: 1,
    right: 1,
  },
  output: {
    mode: 'multiply',
    left: 0,
    top: 1.5,
    right: 0,
    bottom: 0,
  },
  name: 'Confluence',
  description:
    'Qither shards falling from the heavens seem to be qualitatively identical to those found with the depths of the world. Are the heavens therefore a primordial form of the earth? Or, more worryingly, does it mean that the falling stars come from all directions? Is the world beneath the ground constantly being pummeled by stars that have to this day gone uncombatted?',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
