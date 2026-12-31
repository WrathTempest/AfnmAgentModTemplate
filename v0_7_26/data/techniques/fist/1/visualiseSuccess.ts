import { Technique } from '../../../../types/technique';
import { deadlyFocus } from '../deadlyFocus';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/visualiseSuccess.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { rippleForce } from '../rippleForce';

export const visualiseSuccess: Technique = {
  name: 'Visualise Success',
  icon: icon,
  type: 'fist',
  realm: 'bodyForging',
  costs: [
    {
      buff: flow,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: deadlyFocus,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: rippleForce,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'stacks2',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', deadlyFocus.name, 2),
    stacks2: createStacksUpgradeMap('stacks2', 'empowered', rippleForce.name, 2),
  },
};
