import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/fist/combatMeditation.png';
import { createStacksUpgradeMap, createUpgradeMapStepped } from '../../mastery/createUpgradeMap';
import { deadlyFocus } from '../deadlyFocus';

export const combatMeditation: Technique = {
  name: 'Combat Meditation',
  icon: icon,
  type: 'fist',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Combat Meditation',
        icon: icon,
        canStack: true,
        stats: {
          temphpBoost: {
            value: 20,
            stat: undefined,
            upgradeKey: 'temphpBoost',
          },
        },
        tooltip:
          'Any time you gain {buffSelf.buff}, gain an additional {buffSelf.amount} of {buffSelf.buff}. At the end of each round, lose a stack of <name>Combat Meditation</name>.',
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
            trigger: 'createBuff.' + deadlyFocus.name,
            effects: [
              {
                kind: 'buffSelf',
                buff: deadlyFocus,
                amount: {
                  value: 2,
                  stat: undefined,
                  upgradeKey: 'deadlyFocusStacks',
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
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Combat Meditation', 1),
    deadlyFocusStacks: createStacksUpgradeMap('deadlyFocusStacks', 'empowered', 'Deadly Focus', 1),
    temphpBoost: createUpgradeMapStepped(
      'temphpBoost',
      'empowered',
      'Increase Temporary Health Boost by <num>{change}%</num>',
      10,
    ),
  },
};
