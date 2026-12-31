import { Technique } from '../../../../types/technique';
import {
  createStacksUpgradeMap,
  createTemporaryHealthUpgradeMap,
} from '../../mastery/createUpgradeMap';
import { flow } from '../flow';
import feilianStanceIconAsset from '../../../../assets/techniques/fist/FeilianStance.png';
import { stanceBuffType } from '../fistBuffs';

export const feilianStance: Technique = {
  name: 'Feilian Stance',
  icon: feilianStanceIconAsset,
  type: 'fist',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Feilian Stance',
        icon: feilianStanceIconAsset,
        buffType: stanceBuffType,
        canStack: true,
        type: 'fist',
        stats: {},
        stacks: 1,
        tooltip:
          'The next time you take damage to your health, remove all stacks of this buff to reduce that damage by <num>50%</num> and gain {temporaryHealth.amount} temporary health. Before each technique, lose a stack.',
        beforeTechniqueEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        damageInterceptorEffects: [
          {
            phase: 'postBarrier',
            damageTypes: ['normal', 'corrupt'],
            damageModifier: {
              kind: 'reduce',
              percent: 50,
            },
            effects: [
              {
                kind: 'temporaryHealth',
                amount: {
                  value: 1,
                  stat: 'power',
                  upgradeKey: 'tempHp',
                },
              },
              {
                kind: 'negate',
              },
            ],
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
        multiplyByStanceLength: true,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', flow.name, 2),
    tempHp: createTemporaryHealthUpgradeMap('tempHp', 'empowered'),
  },
};
