import { Technique } from '../../../../../types';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { flow } from '../../flow';
import { stanceBuffType } from '../../fistBuffs';
import iconAsset from '../../../../../assets/techniques/fist/TaowuStance.png';

export const taowuStance: Technique = {
  name: 'Taowu Stance',
  icon: iconAsset,
  type: 'fist',
  realm: 'lifeFlourishing',
  dropletCost: 1,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 9,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Taowu Stance',
        icon: iconAsset,
        canStack: true,
        buffType: stanceBuffType,
        initialState: {
          hits: '0',
        },
        statsTooltip: `Fist Boost: <num>+5%</num> for each time you've dealt <name>Fist</name> damage whilst this buff is active, up to a maximum of <num>+100%</num>.
          <br/>
          Power: <num>+5%</num> for each time you've dealt <name>Fist</name> damage whilst this buff is active, up to a maximum of <num>+100%</num>.`,
        stateTooltip: 'Fist Damage Hits: <num>{hits}</num>',
        stats: {
          fistBoost: {
            value: 5,
            stat: undefined,
            eqn: 'hits',
            max: {
              value: 100,
              stat: undefined,
            },
          },
          power: {
            value: 0.05,
            stat: 'power',
            eqn: 'hits',
            max: {
              value: 1,
              stat: 'power',
            },
          },
        },
        triggeredBuffEffects: [
          {
            trigger: 'damageHpOrBarrier-fist',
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
        stacks: 1,
        beforeTechniqueEffects: [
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
        value: 1,
        stat: undefined,
        multiplyByStanceLength: true,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', flow.name, 4),
  },
};
