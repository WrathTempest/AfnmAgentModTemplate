import { Technique } from '../../../../../types';
import { createStacksUpgradeMap, createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/none/reactiveStance.png';
import shield from '../../../../../assets/blessing/burstShield.png';
import atk from '../../../../../assets/blessing/desperateFury.png';

export const reactiveStance: Technique = {
  name: 'Reactive Stance',
  icon: icon,
  type: 'none',
  noneType: 'Star Observers',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.8,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Reactive Stance',
        icon: icon,
        canStack: true,
        stats: undefined,
        tooltip: `Each time you use a damaging technique, gain <name>Follow Through</name>.<br>Each time you use a barrier technique, gain <name>Brace for Impact</name>.<br>At the end of each round lose a stack.`,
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
            trigger: 'use.damage',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Follow Through',
                  icon: atk,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.1,
                      stat: 'power',
                      scaling: 'stacks',
                      upgradeKey: 'triggerPower',
                      max: {
                        value: 0.7,
                        stat: 'power',
                      },
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'negate',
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
          },
          {
            trigger: 'use.barrier',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Brace for Impact',
                  icon: shield,
                  canStack: true,
                  stats: {
                    barrierMitigation: {
                      value: 5,
                      stat: undefined,
                      scaling: 'stacks',
                      max: {
                        value: 35,
                        stat: undefined,
                      },
                      upgradeKey: 'triggerDefense',
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'negate',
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
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Reactive Stance', 1),
    triggerPower: createUpgradeMapSimple(
      'triggerPower',
      'empowered',
      `Increase power gained by <num>{change}%</num>.`,
      false,
      {
        mundane: 0.02,
        qitouched: 0.05,
        empowered: 0.08,
        resplendent: 0.11,
        incandescent: 0.14,
        transcendent: 0.17,
      },
      (value: number) => Math.floor(value * 100),
    ),
    triggerDefense: createUpgradeMapSimple(
      'triggerDefense',
      'empowered',
      `Increase barrier mitigation gained by <num>{change}%</num>.`,
      false,
      {
        mundane: 1,
        qitouched: 2,
        empowered: 3,
        resplendent: 4,
        incandescent: 5,
        transcendent: 6,
      },
      (value: number) => value,
    ),
  },
};
