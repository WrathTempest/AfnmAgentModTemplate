import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/disruptionWave.png';

export const disruptionWaveBlessing: Blessing = {
  buff: {
    name: 'Disruption Wave',
    icon: icon,
    canStack: false,
    stats: undefined,
    beforeTechniqueEffects: [
      {
        kind: 'damage',
        amount: {
          value: 1,
          stat: 'power',
        },
        damageType: 'disruption',
      },
    ],
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
