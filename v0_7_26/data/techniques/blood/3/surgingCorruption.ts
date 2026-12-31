import { Technique } from '../../../../types/technique';
import { bloodCorruption, bloodReservoir } from '../blood';

import icon from '../../../../assets/techniques/blood/surgingCorruption.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const surgingCorruption: Technique = {
  name: 'Surging Corruption',
  icon: icon,
  type: 'blood',
  realm: 'qiCondensation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodReservoir,
      amount: {
        value: 25,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', bloodReservoir.name, 10),
  },
};
