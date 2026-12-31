import { immortalState } from '../../../vfx/states/combatStates';
import { Technique } from '../../../../types';

import icon from '../../../../assets/techniques/fist/ImmortalBody.png';

import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { flow } from '../flow';

export const immortalBody: Technique = {
  vfxPriority: 'featured',
  name: 'Immortal Body',
  icon: icon,
  type: 'fist',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: flow,
      amount: 5,
    },
  ],
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        vfxState: immortalState,
        name: 'Immortal Body',
        icon: icon,
        canStack: true,
        stats: {
          protection: {
            value: 20,
            stat: undefined,
          },
          dr: {
            value: 20,
            stat: undefined,
          },
          power: {
            value: 0.2,
            stat: 'power',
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
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', 'Immortal Body', 1),
  },
};
