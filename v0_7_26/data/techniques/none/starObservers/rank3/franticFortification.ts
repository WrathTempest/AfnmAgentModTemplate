import { Technique } from '../../../../../types';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/none/franticFortification.png';

export const franticFortification: Technique = {
  name: 'Frantic Fortification',
  icon: icon,
  type: 'none',
  noneType: 'Star Observers',
  realm: 'coreFormation',
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Frantic Fortification',
        icon: icon,
        canStack: true,
        stats: {
          protection: {
            value: 1,
            stat: undefined,
            scaling: 'stacks',
            upgradeKey: 'protection',
            max: {
              value: 60,
              stat: undefined,
            },
          },
        },
        tooltip:
          'Each time damage is received, gain a stack.<br>At the end of each round lose a stack.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'add',
                amount: {
                  value: 1,
                  stat: undefined,
                },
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
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    protection: createUpgradeMapSimple(
      'protection',
      'empowered',
      `Increase protection gained by <num>{change}</num>.`,
      false,
      {
        mundane: 0.5,
        qitouched: 1,
        empowered: 1.5,
        resplendent: 2,
        incandescent: 2.5,
        transcendent: 3,
      },
      (value: number) => value,
    ),
  },
};
