import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { clouds, thunderAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/stormSurgeGenerator.png';

export const stormSurgeGenerator: Technique = {
  vfxPriority: 'featured',
  name: 'Storm Surge Generator',
  icon: icon,
  type: 'cloud',
  realm: 'pillarCreation',
  costs: [
    {
      buff: clouds,
      amount: 5,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Storm Surge Generator',
        icon: icon,
        canStack: true,
        stats: undefined,
        type: 'cloud',
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: thunderAspect,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        onRoundEffects: [
          {
            kind: 'add',
            amount: { value: -1, stat: undefined },
          },
        ],
        interceptBuffEffects: [],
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
        value: 5,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Storm Surge Generator', 1),
  },
};
