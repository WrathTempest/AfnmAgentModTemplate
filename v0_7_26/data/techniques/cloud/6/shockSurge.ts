import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { clouds, thunderAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/ShockSurge.png';

export const shockSurge: Technique = {
  name: 'Shock Surge',
  icon: icon,
  type: 'cloud',
  realm: 'lifeFlourishing',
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
        name: 'Shock Surge',
        icon: icon,
        canStack: true,
        stats: {
          power: {
            value: 0.0045,
            stat: 'power',
            scaling: thunderAspect.name,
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
      buff: thunderAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Shock Surge', 1),
  },
};
