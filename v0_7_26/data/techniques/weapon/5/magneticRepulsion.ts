import { Technique } from '../../../../types';
import {
  createStacksInflictedUpgradeMap,
  createStacksUpgradeMap,
} from '../../mastery/createUpgradeMap';
import { magnetizedMetal, metalShard } from '../weapon';

import icon from '../../../../assets/techniques/weapon/magneticRepulsion.png';

export const magneticRepulsion: Technique = {
  name: 'Magnetic Repulsion',
  icon: icon,
  type: 'weapon',
  realm: 'pillarCreation',
  costs: [
    {
      buff: metalShard,
      amount: 6,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: magnetizedMetal,
      amount: {
        value: 4,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Magnetic Repulsion',
        icon: icon,
        canStack: true,
        type: 'weapon',
        stats: {
          weakness: {
            value: 15,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'debuffstacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', magnetizedMetal.name, 2),
    debuffstacks: createStacksInflictedUpgradeMap(
      'debuffstacks',
      'empowered',
      'Magnetic Repulsion',
      1,
    ),
  },
};
