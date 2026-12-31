import { Technique } from '../../../../types';
import iconAsset from '../../../../assets/techniques/soul/ThousandSplinters.png';

export const thousandSplinters: Technique = {
  name: 'Thousand Splinters',
  icon: iconAsset,
  type: 'none',
  noneType: 'Soul',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Thousand Splinters',
        icon: iconAsset,
        canStack: true,
        stats: undefined,
        stacks: 1,
        tooltip:
          'Each time you take damage to your health, gain a stack of <name>Splintered Vulnerability</name>. At the end of each round lose a stack.',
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
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Splintered Vulnerability',
                  icon: iconAsset,
                  canStack: true,
                  stats: {
                    vulnerability: {
                      value: 1,
                      stat: undefined,
                      scaling: 'stacks',
                      upgradeKey: 'vulnerability',
                    },
                  },
                  stacks: 1,
                  onRoundEffects: [{ kind: 'negate' }],
                },
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
          },
        ],
      },
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};
