import { Technique } from '../../../../../types';
import { shadowSickness } from '../../../../mine/shadowSickness';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/none/darkBargain.png';

export const darkBargain: Technique = {
  name: 'Dark Bargain',
  icon: icon,
  type: 'none',
  noneType: 'Shadow',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'buffSelf',
      buff: shadowSickness,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Dark Power',
        icon: icon,
        canStack: true,
        stats: {
          power: {
            value: 0.25,
            stat: 'power',
          },
          critchance: {
            value: 15,
            stat: undefined,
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
        upgradeKey: 'buffStacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', shadowSickness.name, -1),
    buffStacks: createStacksUpgradeMap('buffStacks', 'empowered', 'Dark Power', 1),
  },
};
