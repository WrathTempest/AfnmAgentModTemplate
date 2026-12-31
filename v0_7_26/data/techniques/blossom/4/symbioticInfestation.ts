import { Technique } from '../../../../types/technique';
import { fragrantBlossom, fungalBuffType } from '../blossom';

import { createCostUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

import icon from '../../../../assets/techniques/blossom/symbioticInfestation.png';

export const symbioticInfestation: Technique = {
  name: 'Symbiotic Infestation',
  icon: icon,
  type: 'blossom',
  realm: 'coreFormation',
  stanceRestriction: 'opener',
  tooltip: 'Add {[0].amount} to every <name>Fungal</name> you currently have.',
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
      group: fungalBuffType,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Fungal', 2),
    cost: createCostUpgradeMap('cost', 'empowered', fragrantBlossom.name, -1),
  },
};
