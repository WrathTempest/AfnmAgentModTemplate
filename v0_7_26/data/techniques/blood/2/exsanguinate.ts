import { Technique } from '../../../../types/technique';
import { bloodCorruption, bloodReservoir } from '../blood';

import icon from '../../../../assets/techniques/blood/exsanguinate.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const exsanguinate: Technique = {
  name: 'Exsanguinate',
  icon: icon,
  type: 'blood',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.3,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodReservoir,
      amount: {
        value: 10,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'resplendent', bloodReservoir.name, 5),
  },
};
