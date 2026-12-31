import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/ConvergenceoftheThree.png';

export const convergenceOfTheThree: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    left: 1,
    bottom: 1,
    right: 1,
  },
  output: {
    mode: 'multiply',
    left: 0,
    top: 1.5,
    right: 0,
    bottom: 0,
  },
  name: 'Convergence of the Three',
  description:
    "A strange shard, even amongst the already strange shards pulled from the depths of a soul world. Absorbing qither in vast amounts, it can amplify and push out a force many times greater than the input. The first reports of this shard surfaced in the reign of Diao Gian, where it existed as one of the few documented ways to enter the curated shard held at the center of the Gian compound for those ready to follow in their progentior's footsteps.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
