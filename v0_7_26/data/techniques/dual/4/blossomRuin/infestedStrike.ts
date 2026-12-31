import { Technique } from '../../../../../types/technique';
import { fatalFlora, fragrantBlossom } from '../../../blossom/blossom';
import { flow } from '../../../fist/flow';

import icon from '../../../../../assets/techniques/dual/infestedStrike.png';

import {
  createPowerUpgradeMap,
  createCostUpgradeMap,
  createRequirementUpgradeMap,
} from '../../../mastery/createUpgradeMap';

export const infestedStrike: Technique = {
  name: 'Infested Strike',
  icon,
  type: ['blossom', 'fist'],
  realm: 'coreFormation',
  stanceRestriction: 'finisher',
  requirements: [
    {
      buff: fragrantBlossom,
      amount: 9,
      upgradeKey: 'fragrantCost',
    },
  ],
  costs: [
    {
      buff: flow,
      amount: 5,
      upgradeKey: 'flowCost',
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 4,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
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
    basePower: createPowerUpgradeMap('power', 'empowered'),
    flowCost: createCostUpgradeMap('flowCost', 'empowered', flow.name, -2),
    fragrantCost: createRequirementUpgradeMap(
      'fragrantCost',
      'empowered',
      fragrantBlossom.name,
      -2,
    ),
  },
};
