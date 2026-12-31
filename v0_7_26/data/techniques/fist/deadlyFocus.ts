import { Buff } from '../../../types/buff';

import icon from '../../../assets/techniques/fist/visualiseSuccess.png';

export const deadlyFocus: Buff = {
  name: 'Deadly Focus',
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: 0.3,
      stat: 'power',
    },
    damageBoost: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 30,
        stat: undefined,
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  cantUpgrade: true,
};
