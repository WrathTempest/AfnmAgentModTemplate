import { Technique } from '../../../../../types';
import { shadowSickness } from '../../../../mine/shadowSickness';

import icon from '../../../../../assets/techniques/none/shadowInfusion.png';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

export const shadowInfusion: Technique = {
  name: 'Shadow Infusion',
  displayName: 'Shadow Endowment',
  icon: icon,
  type: 'none',
  noneType: 'Shadow',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'buffSelf',
      buff: shadowSickness,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Shadow Endowment',
        icon: icon,
        canStack: true,
        stats: {
          power: {
            value: 1,
            stat: 'power',
          },
          critmultiplier: {
            value: 50,
            stat: undefined,
          },
        },
        beforeTechniqueEffects: [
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
        upgradeKey: 'infusionStacks',
      },
    },
  ],
  upgradeMasteries: {
    infusionStacks: createStacksUpgradeMap('infusionStacks', 'incandescent', 'Shadow Endowment', 2),
  },
};
