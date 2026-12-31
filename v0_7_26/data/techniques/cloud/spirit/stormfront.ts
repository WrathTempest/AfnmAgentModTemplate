import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { galeAspect, mistAspect, thunderAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/stormfront.png';

export const stormfront: Technique = {
  name: 'Stormfront',
  icon: icon,
  type: 'cloud',
  realm: 'pillarCreation',
  dropletCost: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'thunder',
      },
    },
    {
      kind: 'buffSelf',
      buff: galeAspect,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'gale',
      },
    },
    {
      kind: 'buffSelf',
      buff: mistAspect,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'mist',
      },
    },
  ],
  upgradeMasteries: {
    thunder: createStacksUpgradeMap('thunder', 'empowered', thunderAspect.name, 2),
    gale: createStacksUpgradeMap('gale', 'empowered', galeAspect.name, 2),
    mist: createStacksUpgradeMap('mist', 'empowered', mistAspect.name, 2),
  },
};
