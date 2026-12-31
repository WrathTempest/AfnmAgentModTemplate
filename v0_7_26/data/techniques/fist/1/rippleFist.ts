import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/fist/fistStrike.png';
import {
  createPowerUpgradeMap,
  createStacksUpgradeMap,
  createTemporaryHealthUpgradeMap,
} from '../../mastery/createUpgradeMap';
import { rippleForce } from '../rippleForce';

export const rippleFist: Technique = {
  name: 'Ripple Fist',
  icon: icon,
  type: 'fist',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.65,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'temporaryHealth',
      amount: {
        value: 0.45,
        stat: 'power',
        upgradeKey: 'temporaryHealth',
      },
    },
    {
      kind: 'buffSelf',
      buff: rippleForce,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    temporaryHealth: createTemporaryHealthUpgradeMap('temporaryHealth', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', rippleForce.name, 1),
  },
};
