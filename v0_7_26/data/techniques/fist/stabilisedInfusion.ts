import { Buff } from '../../../types';

import icon from '../../../assets/techniques/fist/StabiliseInfusions.png';

export const stabilisedInfusion: Buff = {
  name: 'Stabilised Infusion',
  icon: icon,
  canStack: false,
  stats: undefined,
  tooltip:
    'Prevents <name>Infusions</name> from being removed this round. Removed at the end of the round.',
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
  priority: -999,
};
