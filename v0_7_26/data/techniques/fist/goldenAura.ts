import { Buff } from '../../../types';

import icon from '../../../assets/techniques/fist/goldenAura.png';

export const goldenAura: Buff = {
  name: 'Golden Aura',
  icon: icon,
  canStack: true,
  stats: {
    fistBoost: {
      value: 20,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
  cantUpgrade: true,
};
