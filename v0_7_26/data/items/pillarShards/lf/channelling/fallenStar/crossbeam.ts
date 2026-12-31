import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/Crossbeam.png';

export const crossbeam: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 1,
    right: 1,
  },
  output: {
    mode: 'multiply',
    left: 0.5,
    top: 1,
    right: 0,
    bottom: 0,
  },
  name: 'Crossbeam',
  description:
    'It is said that in the distant past, breaking through to the higher realms was easier. The firmament pressed less on the inner world, and fewer stars fell from the heavens. Almost as if a protective arm was wrapped around reality, shielding all from harm.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
