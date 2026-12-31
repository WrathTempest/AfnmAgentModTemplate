import { Technique } from '../../../../types/technique';
import { blossomFlag, fragrantBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/symbioticGrowth.png';
import { createCostUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const symbioticGrowth: Technique = {
  name: 'Symbiotic Growth',
  icon: icon,
  type: 'blossom',
  realm: 'qiCondensation',
  stanceRestriction: 'opener',
  tooltip: 'Add {[0].amount} to every <name>Blossom</name> type you currently have.',
  costs: [
    {
      buff: fragrantBlossom,
      amount: 5,
      upgradeKey: 'cost',
    },
  ],
  effects: [
    {
      kind: 'modifyBuffGroup',
      group: blossomFlag,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Blossom', 1),
    cost: createCostUpgradeMap('cost', 'empowered', fragrantBlossom.name, -1),
  },
};
