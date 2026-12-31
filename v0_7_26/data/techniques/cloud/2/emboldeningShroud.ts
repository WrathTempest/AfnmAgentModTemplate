import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { clouds, mistAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/emboldeningShroud.png';

export const emboldeningShroud: Technique = {
  name: 'Emboldening Shroud',
  icon: icon,
  type: 'cloud',
  realm: 'meridianOpening',
  costs: [
    {
      buff: clouds,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Emboldening Shroud',
        icon: icon,
        canStack: true,
        stats: {
          power: {
            value: 0.03,
            stat: 'power',
            scaling: 'stacks',
            max: {
              value: 3,
              stat: 'power',
            },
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
    {
      kind: 'buffSelf',
      isAdditionalTooltip: true,
      buff: mistAspect,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Emboldening Shroud', 2),
  },
};
