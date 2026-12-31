import { Technique } from '../../../../types/technique';
import { clouds } from '../cloud';

import icon from '../../../../assets/techniques/cloud/gatherClouds.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const gatherClouds: Technique = {
  name: 'Gather Clouds',
  icon: icon,
  type: 'cloud',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.97,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: clouds,
      amount: {
        value: 4,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', clouds.name, 3),
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
