import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/fist/surgingFist.png';
import {
  createPowerUpgradeMap,
  createStacksUpgradeMap,
  createTemporaryHealthUpgradeMap,
} from '../../mastery/createUpgradeMap';
import { deadlyFocus } from '../deadlyFocus';

export const surgingFist: Technique = {
  name: 'Surging Fist',
  icon: icon,
  type: 'fist',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.85,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'temporaryHealth',
      amount: {
        value: 0.55,
        stat: 'power',
        upgradeKey: 'temporaryHealth',
      },
    },
    {
      kind: 'buffSelf',
      buff: deadlyFocus,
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
    stacks: createStacksUpgradeMap('stacks', 'empowered', deadlyFocus.name, 1),
  },
};
