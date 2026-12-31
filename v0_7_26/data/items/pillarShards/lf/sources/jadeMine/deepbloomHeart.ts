import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/DeepbloomHeart.png';

export const deepbloomHeart: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: 'Emits <num>7</num> Qither.',
  output: {
    mode: 'flat',
    left: 0,
    top: 7,
    right: 0,
    bottom: 0,
  },
  maxInstances: 1,
  name: 'Deepbloom Heart',
  description:
    'There is a grim symmetry to the Yu Mai depths. The further down the bloom has eaten, the richer the qither left behind, and the more total its corruption. A heart drawn from the lowest flooded seams could rival a primordial source for raw power, were that power not bound up wholly with the rot that made it. The first cultivators to spend one inside a shattered soul did so from desperation, having no purer source to hand. That desperation became a method, and the method is the reason the deep mine is worked at all today.',
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'lifeFlourishing',
};
