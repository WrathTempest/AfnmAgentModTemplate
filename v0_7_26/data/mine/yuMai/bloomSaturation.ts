import { Buff } from '../../../types/buff';

import sicknessIcon from '../../../assets/techniques/BloomSaturation.png';

export const bloomSaturation: Buff = {
  name: 'Bloom Saturation',
  icon: sicknessIcon,
  canStack: true,
  stats: {
    barrierBleed: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
    },
    healingBoost: {
      value: -2,
      stat: undefined,
      scaling: 'stacks',
    },
    temphpBoost: {
      value: -2,
      stat: undefined,
      scaling: 'stacks',
    },
    maxtoxicity: {
      value: -0.05,
      stat: 'maxtoxicity',
      scaling: 'stacks',
    },
  },
  stacks: 1,
  persistence: {
    persistAfterCombat: true,
    decayPerMonth: 1,
  },
};
