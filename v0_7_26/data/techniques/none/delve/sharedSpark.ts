import { Buff, Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import icon from '../../../../assets/techniques/buffs/SharedSpark.png';

const caughtSpark: Buff = {
  name: 'Caught Spark',
  icon,
  canStack: false,
  stacks: 1,
  stats: {
    critchance: {
      value: 100,
      stat: undefined,
    },
  },
  tooltip: 'Removed the next time you have a critical effect.',
  triggeredBuffEffects: [
    {
      trigger: 'critDamage',
      effects: [
        {
          kind: 'negate',
        },
      ],
    },
    {
      trigger: 'critHeal',
      effects: [
        {
          kind: 'negate',
        },
      ],
    },
    {
      trigger: 'critBarrier',
      effects: [
        {
          kind: 'negate',
        },
      ],
    },
  ],
};

export const sharedSpark: Technique = {
  name: 'Shared Spark',
  icon,
  type: 'none',
  noneType: 'Soul',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Shared Spark',
        icon,
        canStack: true,
        stats: undefined,
        stacks: 1,
        tooltip:
          'Each time you deal critical damage, grant your allies <name>Caught Spark</name>. At the end of each round lose a stack.',
        triggeredBuffEffects: [
          {
            trigger: 'critDamage',
            effects: [
              {
                kind: 'buffSelf',
                buff: caughtSpark,
                amount: {
                  value: 1,
                  stat: undefined,
                },
                targeting: 'party',
              },
            ],
          },
        ],
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Shared Spark', 1),
  },
};
