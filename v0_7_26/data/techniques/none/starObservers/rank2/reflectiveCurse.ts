import { illusionVfx } from '../../../../vfx/techniques/illusion';
import { Technique } from '../../../../../types';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/none/reflectiveCurse.png';

export const reflectiveCurse: Technique = {
  name: 'Reflective Curse',
  icon: icon,
  type: 'none',
  noneType: 'Star Observers',
  realm: 'qiCondensation',
  tooltip: `Inflict {buffTarget.buff}.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        vfx: [illusionVfx],
        name: 'Reflective Curse',
        icon: icon,
        canStack: false,
        stats: undefined,
        type: 'none',
        tooltip: `Each time the bearer of this curse uses a damaging technique, they take {damageSelf.amount} damage.`,
        triggeredBuffEffects: [
          {
            trigger: 'use.damage',
            effects: [
              {
                kind: 'damageSelf',
                amount: {
                  value: 15000,
                  stat: undefined,
                  upgradeKey: 'debuffPower',
                },
              },
            ],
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
    debuffPower: createUpgradeMapSimple(
      'debuffPower',
      'resplendent',
      'Increase debuff damage by <num>{change}%</num>.',
      true,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.5,
        incandescent: 1,
        transcendent: 1.5,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};
