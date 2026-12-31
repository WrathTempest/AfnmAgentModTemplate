import { immortalFangVfx } from '../../../../vfx/techniques/immortal-fang';
import { Technique } from '../../../../../types';
import {
  createPowerUpgradeMap,
  createUpgradeMapSimple,
  createStacksInflictedUpgradeMap,
  createStacksUpgradeMap,
  createHealingUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import { qiVial } from '../qiVial';

import icon from '../../../../../assets/techniques/none/shatterBlast.png';
import { contingencyTrigger } from '../contingency';

export const shatterBlast: Technique = {
  vfxPriority: 'featured',
  name: 'Shatter Blast',
  icon,
  type: 'none',
  noneType: 'Immortal Fang',
  realm: 'coreFormation',
  costs: [
    {
      buff: qiVial,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Qi Shattering',
        icon: icon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 25,
            stat: undefined,
            upgradeKey: 'defense',
          },
        },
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
        upgradeKey: 'debuffStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        vfx: [immortalFangVfx],
        name: 'Debuff Contingency',
        icon,
        canStack: true,
        stats: undefined,
        type: 'none',
        buffType: 'Contingency',
        tooltip:
          'Each time any technique applies a debuff to an enemy, gain {buffSelf.amount} of {buffSelf.buff}. At the end of each round lose a stack.',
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
            trigger: 'use.buffTarget',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Contingency Healing',
                  icon,
                  canStack: true,
                  stats: undefined,
                  stacks: 1,
                  tooltip:
                    'Before your next technique, heal for {heal.amount} per stack. Then, remove this buff.',
                  beforeTechniqueEffects: [
                    {
                      kind: 'heal',
                      amount: {
                        value: 0.5,
                        stat: 'power',
                        scaling: 'stacks',
                        upgradeKey: 'triggerHeal',
                      },
                    },
                    { kind: 'negate' },
                  ],
                },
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
    defense: createUpgradeMapSimple(
      'defense',
      'empowered',
      `Increase vulnerability by a further <num>{change}%</num>.`,
      false,
      {
        mundane: 5,
        qitouched: 7,
        empowered: 9,
        resplendent: 11,
        incandescent: 13,
        transcendent: 15,
      },
      (value: number) => Math.floor(value),
    ),
    debuffStacks: createStacksInflictedUpgradeMap('debuffStacks', 'empowered', 'Qi Shattering', 1),
    duration: createStacksUpgradeMap('duration', 'empowered', 'Debuff Contingency', 1),
    triggerHeal: createHealingUpgradeMap('triggerHeal', 'empowered'),
  },
};
