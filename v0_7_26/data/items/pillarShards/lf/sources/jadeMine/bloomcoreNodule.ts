import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/BloomcoreNodule.png';

export const bloomcoreNodule: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: 'Emits <num>3</num> Qither.',
  output: {
    mode: 'flat',
    left: 0,
    top: 5,
    right: 0,
    bottom: 0,
  },
  name: 'Bloomcore Nodule',
  description:
    'The Jade Serpent sect controls every grain that leaves the Yu Mai mine, and the corrupt qither welling up in its deepest galleries is no exception. They buy it cheap from the miners who haul it out, let the credulous grumble that they have been cheated of a true source, and move it quietly out of sight. Whether the sect has found some use for bloom-soaked qither that the rest of the world has not, or simply means to keep so dangerous a thing off the open market, none outside their inner circle will say.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
