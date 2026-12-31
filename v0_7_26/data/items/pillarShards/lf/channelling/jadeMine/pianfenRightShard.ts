import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/PianfenShardRight.png';

export const pianfenRightShard: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 7,
  },
  output: {
    mode: 'flat',
    left: 0,
    top: 7,
    right: 3,
    bottom: 0,
  },
  name: 'Pianfen Shard (Right)',
  description:
    'The Yu Mai mine is the lifeblood of the Jade Serpent sect, and they guard access to its treasures jealously. However, that merely means most need to buy it from their vendors rather than mining it themselves, as selling these riches is how the sect funds its operations.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
