import { Technique } from '../../../../../../types';
import { createStacksUpgradeMap } from '../../../../mastery/createUpgradeMap';
import { frozenStars } from '../../../celestial';

import icon from '../../../../../../assets/techniques/celestial/FrozenStars.png';

export const frozenStarsTechnique: Technique = {
  name: 'Frozen Stars',
  icon: icon,
  type: 'celestial',
  realm: 'lifeFlourishing',
  dropletCost: 2,
  effects: [
    {
      kind: 'buffSelf',
      buff: frozenStars,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Frozen Stars', 2),
  },
};
