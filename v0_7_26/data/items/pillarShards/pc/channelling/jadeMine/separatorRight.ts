import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/separatorRight.png';

export const separatorRight: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: 'Replicates into two weak qither beams.',
  inputs: {
    bottom: 1,
  },
  output: {
    mode: 'flat',
    left: 0,
    top: 1,
    right: 1,
    bottom: 0,
  },
  name: 'Fenge Shard (Right)',
  description:
    'What lies beyond the realm of Pillar Creation? All know the name of the realm, but few know what it truly entails. Once a soul world is formed, what exactly is its purpose? Only those within the Life Flourishing realm can answer that question, yet few are willing to share their secrets. As is often the story in the cultivation world, secrecy is seen as the key to power.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
