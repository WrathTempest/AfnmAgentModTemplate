import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/separatorRight.png';

export const greaterFengeRightShard: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'flat',
    left: 0,
    top: 2,
    right: 2,
    bottom: 0,
  },
  name: 'Greater Fenge Shard (Right)',
  description:
    'What lies beyond the realm of Pillar Creation? All know the name of the realm, but few know what it truly entails. Once a soul world is formed, what exactly is its purpose? Only those within the Life Flourishing realm can answer that question, yet few are willing to share their secrets. As is often the story in the cultivation world, secrecy is seen as the key to power.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
