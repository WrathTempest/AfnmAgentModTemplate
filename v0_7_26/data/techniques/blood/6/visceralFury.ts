import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import iconAsset from '../../../../assets/techniques/blood/VisceralFury.png';

export const visceralFury: Technique = {
  name: 'Visceral Fury',
  icon: iconAsset,
  type: 'blood',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Visceral Fury',
        icon: iconAsset,
        canStack: true,
        stats: {
          bloodBoost: {
            value: 5,
            stat: undefined,
            scaling: 'hits',
          },
        },
        initialState: {
          hits: '0',
        },
        statsTooltip: 'Blood Boost: <num>+5%</num> each time you take damage to your health this round.',
        stateTooltip: 'Times damaged this round: <num>{hits}</num>',
        stacks: 1,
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
        onRoundEffects: [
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
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Visceral Fury', 1),
  },
};
