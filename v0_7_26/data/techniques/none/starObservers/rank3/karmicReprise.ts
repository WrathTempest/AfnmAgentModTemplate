import { Technique } from '../../../../../types';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/none/karmicReprise.png';

export const karmicReprise: Technique = {
  name: 'Karmic Reprise',
  icon: icon,
  type: 'none',
  noneType: 'Star Observers',
  realm: 'coreFormation',
  maxInstances: 1,
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Karmic Reprise',
        icon: icon,
        canStack: true,
        stats: {
          weakness: {
            value: 1,
            stat: undefined,
            scaling: 'stacks',
            upgradeKey: 'power',
            max: {
              value: 60,
              stat: undefined,
            },
          },
        },
        tooltip:
          'Each time a damaging technique is used, gain a stack.<br>At the end of each round lose a stack.',
        triggeredBuffEffects: [
          {
            // Listen on `technique.use.damage` (fired once per damage effect
            // inside a technique by executeTechnique.ts) instead of the broader
            // `use.damage` (also fired by executeBuff.ts when a buff-driven
            // damage effect resolves). The latter was over-counting: a single
            // damaging technique would stack Karmic Reprise several times when
            // any equipment / artefact proc fired its own `kind: 'damage'`
            // effect during the cascade, even though the tooltip promises one
            // stack per damaging technique.
            trigger: 'technique.use.damage',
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
    power: createUpgradeMapSimple(
      'power',
      'empowered',
      `Further increase weakness by <num>{change}%</num>.`,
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
