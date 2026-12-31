import { Buff } from '../../../types/buff';

import icon from '../../../assets/techniques/fist/transcendentalFocus.png';
import { deadlyFocus } from './deadlyFocus';

export const transcendentFocus: Buff = {
  name: 'Transcendent Focus',
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: 0.01,
      stat: 'power',
      scaling: deadlyFocus.name,
      max: {
        value: 0.9,
        stat: 'power',
      },
    },
    critchance: {
      value: 0.3,
      stat: undefined,
      scaling: deadlyFocus.name,
      max: {
        value: 27,
        stat: undefined,
      },
    },
    overcrit: {
      value: 0.2,
      stat: undefined,
      scaling: deadlyFocus.name,
      max: {
        value: 18,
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
