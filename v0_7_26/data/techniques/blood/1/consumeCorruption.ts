import { Technique } from '../../../../types/technique';
import { bloodCorruption } from '../blood';

import icon from '../../../../assets/techniques/blood/consumeCorruption.png';
import { createHealingUpgradeMap } from '../../mastery/createUpgradeMap';

export const consumeCorruption: Technique = {
  name: 'Consume Corruption',
  icon: icon,
  type: 'blood',
  realm: 'bodyForging',
  tooltip:
    'Consume <num>half</num> of your {consumeSelf.buff} to heal for {heal.amount} health per stack consumed.',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.6,
        stat: 'power',
        scaling: bloodCorruption.name,
        upgradeKey: 'power',
        eqn: '0.5',
      },
    },
    {
      kind: 'consumeSelf',
      buff: bloodCorruption,
      amount: {
        value: 0.5,
        stat: undefined,
        scaling: bloodCorruption.name,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createHealingUpgradeMap('power', 'empowered'),
  },
};
