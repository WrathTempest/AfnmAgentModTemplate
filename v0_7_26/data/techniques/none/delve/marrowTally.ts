import { Technique } from '../../../../types';
import { createBarrierUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import iconAsset from '../../../../assets/techniques/soul/MarrowTally.png';

export const marrowTally: Technique = {
  name: 'Marrow Tally',
  icon: iconAsset,
  type: 'none',
  noneType: 'Soul',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Marrow Tally',
        icon: iconAsset,
        canStack: true,
        stats: undefined,
        stacks: 1,
        initialState: {
          hits: '0',
        },
        stateTooltip: 'Hits: <num>{hits}</num>',
        tooltip:
          'At the end of each round, grant {barrier.amount} barrier to yourself and your allies for each hit that dealt health damage to you that round. Then, lose a stack.',
        onRoundEffects: [
          {
            kind: 'barrier',
            amount: {
              value: 0.3,
              stat: 'power',
              eqn: 'hits',
              upgradeKey: 'power',
            },
            targeting: 'all',
          },
          {
            kind: 'setState',
            key: 'hits',
            value: {
              value: 0,
              stat: undefined,
            },
          },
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
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'setState',
                key: 'hits',
                value: {
                  value: 1,
                  stat: undefined,
                  eqn: 'hits + 1',
                },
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
    power: createBarrierUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Marrow Tally', 1),
  },
};
