import { Technique } from '../../../../types/technique';
import { bloodCorruption } from '../blood';

import icon from '../../../../assets/techniques/blood/clottedBarrier.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const clottedBarrier: Technique = {
  name: 'Clotted Barrier',
  icon: icon,
  type: 'blood',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.05,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'barrier',
      amount: {
        value: 2,
        stat: 'power',
        upgradeKey: 'power',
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
  },
};
