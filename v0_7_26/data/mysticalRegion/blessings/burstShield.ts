import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/burstShield.png';

export const burstShieldBlessing: Blessing = {
  buff: {
    name: 'Burst Shield',
    icon: icon,
    canStack: false,
    stats: undefined,
    tooltip: 'At the start of combat gain <num>100%</num> barrier.',
    onRoundStartEffects: [
      {
        kind: 'barrier',
        amount: {
          value: 1,
          stat: 'maxbarrier',
        },
      },
      {
        kind: 'negate',
      },
    ],
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
