import { Technique } from '../../../../../types';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { qiVial } from '../qiVial';

import icon from '../../../../../assets/techniques/none/envelopingShield.png';
import { contingencyTrigger } from '../contingency';

export const envelopingShield: Technique = {
  name: 'Enveloping Shield',
  icon,
  type: 'none',
  noneType: 'Immortal Fang',
  realm: 'coreFormation',
  costs: [
    {
      buff: qiVial,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Vial Contingency',
        icon,
        canStack: true,
        stats: undefined,
        buffType: 'Contingency',
        tooltip:
          'Each time you spend a vial as a technique cost, gain <num>1</num> vial back. At the end of each round lose a stack.',
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'spend.Qi Vial',
            effects: [
              {
                kind: 'buffSelf',
                buff: qiVial,
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
              {
                kind: 'trigger',
                triggerKey: contingencyTrigger,
                amount: {
                  value: 1,
                  stat: undefined,
                },
                hidden: true,
              },
            ],
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'duration',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    duration: createStacksUpgradeMap('duration', 'empowered', 'Vial Contingency', 1),
  },
};
