import { Technique } from '../../../../types';
import { createMaxIncreaseUpgradeMap } from '../../mastery/createUpgradeMap';
import { flow } from '../flow';
import { rippleForce } from '../rippleForce';

import icon from '../../../../assets/techniques/fist/Quickstep.png';

export const quickstep: Technique = {
  name: 'Quickstep',
  icon: icon,
  type: 'fist',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  tooltip:
    'Double your {[0].buff} (Maximum gain of {[0].max}) and double your {[1].buff} (Maximum gain of {[1].max}).',
  effects: [
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 1,
        stat: undefined,
        scaling: flow.name,
        max: {
          value: 5,
          stat: undefined,
          upgradeKey: 'maxFlowStacks',
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: rippleForce,
      amount: {
        value: 1,
        stat: undefined,
        scaling: rippleForce.name,
        max: {
          value: 5,
          stat: undefined,
          upgradeKey: 'maxRippleStacks',
        },
      },
    },
  ],
  upgradeMasteries: {
    maxFlowStacks: createMaxIncreaseUpgradeMap('maxFlowStacks', 'empowered', flow.name, 2),
    maxRippleStacks: createMaxIncreaseUpgradeMap(
      'maxRippleStacks',
      'empowered',
      rippleForce.name,
      2,
    ),
  },
};
