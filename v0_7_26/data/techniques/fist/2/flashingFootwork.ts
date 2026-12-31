import { Technique } from '../../../../types/technique';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/flashingFootwork.png';
import { createMaxIncreaseUpgradeMap } from '../../mastery/createUpgradeMap';

export const flashingFootwork: Technique = {
  name: 'Flashing Footwork',
  icon: icon,
  type: 'fist',
  realm: 'meridianOpening',
  maxInstances: 1,
  tooltip: 'Double your {[0].buff} (Maximum gain of {[0].max}).',
  effects: [
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 1,
        stat: undefined,
        scaling: flow.name,
        max: {
          value: 8,
          stat: undefined,
          upgradeKey: 'maxStacks',
        },
      },
    },
  ],
  upgradeMasteries: {
    maxStacks: createMaxIncreaseUpgradeMap('maxStacks', 'empowered', flow.name, 3),
  },
};
