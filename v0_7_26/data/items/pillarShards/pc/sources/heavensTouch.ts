import { PillarShardItem } from '../../../../../types/item';

import icon from '../../../../../assets/item/pillarShard/heavensTouch.png';

export const heavensTouch: PillarShardItem = {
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
  name: 'Heavens Touch',
  description:
    'A strange remnant of the tribulation lighting that set you on the path of cultivation. It radiates with a power that seems to yearn to push you beyond, to reconnect with something just out of reach.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  valueTier: 0,
};
