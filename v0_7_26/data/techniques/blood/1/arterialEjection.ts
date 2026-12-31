import { Technique } from '../../../../types/technique';
import { bloodCorruption } from '../blood';

import icon from '../../../../assets/techniques/blood/arterialEjection.png';
import { createDamageUpgradeMap, createHealingUpgradeMap } from '../../mastery/createUpgradeMap';

export const arterialEjection: Technique = {
  name: 'Arterial Ejection',
  icon: icon,
  type: 'blood',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.7,
        stat: 'power',
        upgradeKey: 'heal',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    damage: createDamageUpgradeMap('damage', 'empowered'),
    heal: createHealingUpgradeMap('heal', 'empowered'),
  },
};
