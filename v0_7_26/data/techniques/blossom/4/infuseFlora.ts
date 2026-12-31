import { Technique } from '../../../../types/technique';
import { fatalFlora, fragrantBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/infuseFlora.png';
import { createCostUpgradeMap } from '../../mastery/createUpgradeMap';

export const infuseFlora: Technique = {
  name: 'Infuse Flora',
  icon,
  type: 'blossom',
  realm: 'coreFormation',
  costs: [
    {
      buff: fragrantBlossom,
      amount: 5,
      upgradeKey: 'cost',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: fatalFlora,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    cost: createCostUpgradeMap('cost', 'empowered', fragrantBlossom.name, -1),
  },
};
