import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { magnetizedMetal } from '../weapon';

import icon from '../../../../assets/techniques/weapon/polarizingCatalyst.png';

export const polarizingCatalyst: Technique = {
  name: 'Polarizing Catalyst',
  icon: icon,
  type: 'weapon',
  realm: 'pillarCreation',
  dropletCost: 2,
  maxInstances: 1,
  costs: [],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Polarizing Catalyst',
        icon: icon,
        canStack: false,
        stats: {},
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: magnetizedMetal,
            amount: {
              value: 2,
              stat: undefined,
              upgradeKey: 'stacks',
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', magnetizedMetal.name, 1),
  },
};
