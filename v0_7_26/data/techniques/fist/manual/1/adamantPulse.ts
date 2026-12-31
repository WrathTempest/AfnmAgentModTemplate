import { Technique } from '../../../../../types';
import {
  createDamageUpgradeMap,
  createTemporaryHealthUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import { flow } from '../../flow';

import icon from '../../../../../assets/techniques/fist/adamantPulse.png';

export const adamantPulse: Technique = {
  name: 'Adamant Pulse',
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
      buff: {
        name: 'Adamant Pulse',
        icon,
        type: 'fist',
        canStack: true,
        stats: undefined,
        tooltip:
          'Each time you deal <name>Fist</name> damage, deal {damage.amount} additional damage and gain {temporaryHealth.amount} temporary health. Before each technique lose a stack.',
        triggeredBuffEffects: [
          {
            trigger: 'damageHpOrBarrier-fist',
            effects: [
              {
                kind: 'damage',
                amount: {
                  value: 0.25,
                  stat: 'power',
                  upgradeKey: 'damage',
                },
              },
              {
                kind: 'temporaryHealth',
                amount: {
                  value: 0.2,
                  stat: 'power',
                  upgradeKey: 'temporaryHealth',
                },
              },
            ],
          },
        ],
        beforeTechniqueEffects: [
          {
            kind: 'add',
            amount: { value: -1, stat: undefined },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 2,
        stat: undefined,
        multiplyByStanceLength: true,
      },
    },
  ],
  upgradeMasteries: {
    temporaryHealth: createTemporaryHealthUpgradeMap('temporaryHealth', 'empowered'),
    damage: createDamageUpgradeMap('damage', 'empowered'),
  },
  disableCrystalDrop: true,
};
