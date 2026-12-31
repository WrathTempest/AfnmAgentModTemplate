import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/StarfallTear.png';

export const starfallTear: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: 'Emits <num>3</num> Qither.',
  output: {
    mode: 'flat',
    left: 0,
    top: 3,
    right: 0,
    bottom: 0,
  },
  name: 'Starfall Tear',
  description:
    'Across the world cultivators kill and die for qither sources, the one treasure that opens the way past Pillar Creation, hoarded and guarded and fought over for centuries at a stretch. It is a cruel joke, then, that the heavens scatter the things freely across any field a star happens to strike. But such a gift is poisoned. Star-borne qither answers to no living pillar, and as such it merely serves to taunt those lacking the fortune to seize a true source for themselves.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  valueTier: 1,
};
