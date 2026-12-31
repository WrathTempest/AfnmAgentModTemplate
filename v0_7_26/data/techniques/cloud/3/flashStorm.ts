import { Technique } from '../../../../types/technique';
import { aspectType, clouds } from '../cloud';

import icon from '../../../../assets/techniques/cloud/flashStorm.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const flashStorm: Technique = {
  name: 'Flash Storm',
  icon: icon,
  type: 'cloud',
  realm: 'qiCondensation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: clouds,
      amount: {
        value: 4,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'modifyBuffGroup',
      group: aspectType,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', clouds.name, 2),
  },
};
