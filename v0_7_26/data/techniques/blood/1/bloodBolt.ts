import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/blood/rubyBolt.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { bloodReservoir } from '../blood';

export const bloodBolt: Technique = {
  name: 'Blood Bolt',
  icon: icon,
  type: 'blood',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: bloodReservoir,
      amount: {
        value: 15,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', bloodReservoir.name, 7),
  },
};
