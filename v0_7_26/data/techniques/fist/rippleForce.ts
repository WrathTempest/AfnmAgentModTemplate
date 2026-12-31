import { Buff } from '../../../types/buff';

import icon from '../../../assets/techniques/fist/fistStrike.png';

export const rippleForce: Buff = {
  name: 'Ripple Force',
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 2,
        stat: 'power',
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
