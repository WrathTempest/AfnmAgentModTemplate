import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/fist/advancingFist.png';
import { flow } from '../flow';
import {
  createDamageUpgradeMap,
  createStacksUpgradeMap,
  createTemporaryHealthUpgradeMap,
} from '../../mastery/createUpgradeMap';

export const advancingFist: Technique = {
  name: 'Advancing Fist',
  icon: icon,
  type: 'fist',
  realm: 'bodyForging',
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
      buff: flow,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createDamageUpgradeMap('power', 'empowered'),
    temporaryHealth: createTemporaryHealthUpgradeMap('temporaryHealth', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', flow.name, 1),
  },
};
