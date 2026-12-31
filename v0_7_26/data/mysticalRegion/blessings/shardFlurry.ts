import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/shardFlurry.png';

export const shardFlurryBlessing: Blessing = {
  buff: {
    name: 'Shard Flurry',
    icon: icon,
    canStack: false,
    stats: undefined,
    beforeTechniqueEffects: [
      {
        kind: 'damage',
        amount: {
          value: 0.3,
          stat: 'power',
        },
      },
    ],
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
