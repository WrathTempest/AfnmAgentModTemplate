import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/AnchoroftheTriad.png';

export const anchorOfTheTriad: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 3,
  },
  output: {
    mode: 'multiply',
    left: 0.4,
    top: 0.4,
    right: 0.4,
    bottom: 0,
  },
  name: 'Anchor of the Triad',
  description:
    'Forging new sources of qither has long been an avenue of research for all cultivators who reach the soul realms. However, none of it has ever bourne fruit. Sadly, the only way discovered to empower qither has been to channel it through attuned shards, allowing it to grow within.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
