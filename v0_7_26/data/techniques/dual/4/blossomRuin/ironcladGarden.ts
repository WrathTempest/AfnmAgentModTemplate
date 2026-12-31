import { Technique } from '../../../../../types/technique';
import { fragrantBlossom, ironBlossom } from '../../../blossom/blossom';

import { createCostUpgradeMap, createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { metalShard } from '../../../weapon/weapon';

import icon from '../../../../../assets/techniques/dual/ironcladGarden.png';

export const ironcladGarden: Technique = {
  vfxPriority: 'featured',
  name: 'Ironclad Garden',
  icon,
  type: ['blossom', 'weapon'],
  realm: 'coreFormation',
  costs: [
    {
      buff: metalShard,
      amount: 5,
      upgradeKey: 'metalCost',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Ironclad Garden',
        icon,
        canStack: true,
        stats: undefined,
        tooltip:
          'After each technique, convert {consumeSelf.amount} of <name>Fragrant Blossom</name> into {buffSelf.amount} of <name>Iron Blossom</name>. At the end of each round lose a stack.',
        afterTechniqueEffects: [
          {
            kind: 'buffSelf',
            condition: {
              kind: 'buff',
              buff: fragrantBlossom,
              mode: 'more',
              count: 2,
            },
            buff: ironBlossom,
            amount: {
              value: 2,
              stat: undefined,
              upgradeKey: 'ironBlossomConvert',
            },
          },
          {
            kind: 'consumeSelf',
            condition: {
              kind: 'buff',
              buff: fragrantBlossom,
              mode: 'more',
              count: 2,
            },
            buff: fragrantBlossom,
            amount: {
              value: 2,
              stat: undefined,
            },
          },
        ],
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'ironStacks',
      },
    },
  ],
  upgradeMasteries: {
    metalCost: createCostUpgradeMap('metalCost', 'empowered', metalShard.name, -2),
    ironStacks: createStacksUpgradeMap('ironStacks', 'empowered', 'Ironclad Garden', 1),
    ironBlossomConvert: createStacksUpgradeMap(
      'ironBlossomConvert',
      'empowered',
      ironBlossom.name,
      1,
    ),
  },
};
