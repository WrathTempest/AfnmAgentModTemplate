import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import icon from '../../../../assets/techniques/buffs/TwinPulse.png';

export const twinPulse: Technique = {
  name: 'Twin Pulse',
  icon,
  type: 'none',
  noneType: 'Soul',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Twin Pulse',
        icon,
        canStack: true,
        stats: undefined,
        stacks: 1,
        tooltip:
          'Any time you heal, gain barrier, or gain temporary health, grant <num>40%</num> of it to your allies. At the end of each round lose a stack.',
        triggeredBuffEffects: [
          {
            trigger: 'healthHealed',
            effects: [
              {
                kind: 'heal',
                amount: {
                  value: 1,
                  stat: undefined,
                  eqn: 'floor(rawHeal * 0.4)',
                },
                targeting: 'party',
              },
            ],
          },
          {
            trigger: 'barrierGained',
            effects: [
              {
                kind: 'barrier',
                amount: {
                  value: 1,
                  stat: undefined,
                  eqn: 'floor(barrierAmount * 0.4)',
                },
                targeting: 'party',
              },
            ],
          },
          {
            trigger: 'temporaryHealthGained',
            effects: [
              {
                kind: 'temporaryHealth',
                amount: {
                  value: 1,
                  stat: undefined,
                  eqn: 'floor(tempAmount * 0.4)',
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
      targeting: 'all',
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Twin Pulse', 1),
  },
};
