import { Technique } from '../../../../types';
import iconAsset from '../../../../assets/techniques/soul/GoldenBond.png';
import {
  createStacksUpgradeMap,
  createTemporaryHealthUpgradeMap,
} from '../../mastery/createUpgradeMap';

export const goldenBond: Technique = {
  name: 'Golden Bond',
  icon: iconAsset,
  type: 'none',
  noneType: 'Soul',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Golden Bond',
        icon: iconAsset,
        canStack: true,
        stats: undefined,
        stacks: 1,
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        tooltip:
          'Each time you heal whilst at full health, grant your allies {temporaryHealth.amount} temporary health. At the end of each round lose a stack.',
        triggeredBuffEffects: [
          {
            trigger: 'overHeal',
            effects: [
              {
                kind: 'temporaryHealth',
                amount: {
                  value: 0.2,
                  stat: 'power',
                  upgradeKey: 'power',
                },
                targeting: 'party',
              },
            ],
          },
        ],
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
      targeting: 'all',
    },
  ],
  upgradeMasteries: {
    power: createTemporaryHealthUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Golden Bond', 1),
  },
};
