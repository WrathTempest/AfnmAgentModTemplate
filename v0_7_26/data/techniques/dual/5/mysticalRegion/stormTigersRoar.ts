import { Technique } from '../../../../../types';
import { clouds } from '../../../cloud/cloud';
import { flow } from '../../../fist/flow';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/dual/stormTigersRoar.png';
import { deadlyFocus } from '../../../fist/deadlyFocus';

export const stormTigersRoar: Technique = {
  name: "Storm Tiger's Roar",
  icon: icon,
  type: ['cloud', 'fist'],
  stanceRestriction: 'opener',
  realm: 'pillarCreation',
  costs: [
    {
      buff: deadlyFocus,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: "Storm Tiger's Roar",
        icon: icon,
        canStack: false,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 2,
              stat: undefined,
              upgradeKey: 'flow',
            },
          },
          {
            kind: 'buffSelf',
            buff: clouds,
            amount: {
              value: 2,
              stat: undefined,
              upgradeKey: 'clouds',
            },
          },
        ],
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
  upgradeMasteries: {
    flow: createStacksUpgradeMap('flow', 'empowered', flow.name, 1),
    clouds: createStacksUpgradeMap('clouds', 'empowered', clouds.name, 1),
  },
};
