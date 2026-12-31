import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/GuangsanShard.png';

export const guangsanShard: PillarShardItem = {
  kind: 'pillar_shard',
  inputs: {
    bottom: 5,
  },
  output: {
    mode: 'flat',
    left: 3,
    top: 3,
    right: 3,
    bottom: 0,
  },
  name: 'Guangsan Shard',
  description:
    "Tales exist of an alternate world. Where breaking through was protected, the firmament held at bay by a force exuded from the world itself. A safe reality, where the seventh wall wasn't an existential threat but a mere bottleneck. It is sad, therefore, that Linghe is not that world.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
