import { PillarShardItem } from '../../../../../types/item';

import icon from '../../../../../assets/item/pillarShard/yichanFormationCore.png';

export const yichanFormationCore: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: 'Emits <num>5</num> Qither.',
  output: {
    mode: 'flat',
    left: 0,
    top: 5,
    right: 0,
    bottom: 0,
  },
  maxInstances: 1,
  name: 'Yichan Formation Core',
  description:
    'Salvaged from the depths of a corrupted Mystical Region, this used to serve as one of the countless cores empowering the formation the ascended Emperor Lu Bu Lin left behind. Raging with power so strong it twists the world around it, it can be utilized to provide the Qither for forming a Soul Pillar.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  valueTier: 0,
};
