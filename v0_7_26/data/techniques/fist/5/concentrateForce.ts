import { Technique } from '../../../../types';
import { createMaxIncreaseUpgradeMap } from '../../mastery/createUpgradeMap';
import { flow } from '../flow';
import { rippleForce } from '../rippleForce';

import icon from '../../../../assets/techniques/fist/concentrateForce.png';

export const concentrateForce: Technique = {
  vfxPriority: 'featured',
  name: 'Concentrate Force',
  icon: icon,
  type: 'fist',
  realm: 'pillarCreation',
  costs: [
    {
      buff: flow,
      amount: 4,
    },
  ],
  maxInstances: 1,
  tooltip: 'Double your {[0].buff} (Maximum gain of {[0].max}).',
  effects: [
    {
      kind: 'buffSelf',
      buff: rippleForce,
      amount: {
        value: 1,
        stat: undefined,
        scaling: rippleForce.name,
        max: {
          value: 7,
          stat: undefined,
          upgradeKey: 'maxStacks',
        },
      },
    },
  ],
  upgradeMasteries: {
    maxStacks: createMaxIncreaseUpgradeMap('maxStacks', 'empowered', rippleForce.name, 3),
  },
};
