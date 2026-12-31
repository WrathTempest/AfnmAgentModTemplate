import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/celestial/blazingResurgance.png';
import { sunlight } from '../celestial';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const blazingResurgance: Technique = {
  name: 'Blazing Resurgence',
  icon: icon,
  type: 'celestial',
  realm: 'coreFormation',
  dropletCost: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Blazing Resurgence',
        icon: icon,
        canStack: true,
        stats: undefined,
        tooltip:
          'After each technique, if there is no <name>Sunlight</name> then consume a stack to create <num>2</num> <name>Sunlight</name>.',
        afterTechniqueEffects: [
          {
            kind: 'add',
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} == 0`,
            },
            amount: {
              value: -1,
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} == 0`,
            },
            buff: sunlight,
            amount: {
              value: 2,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Blazing Resurgence', 4),
  },
};
