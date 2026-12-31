import { Technique } from '../../../../types/technique';
import { metalShard } from '../weapon';

import icon from '../../../../assets/techniques/weapon/hammerAnvil.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const hammerAnvil: Technique = {
  name: 'Hammer Anvil',
  icon: icon,
  type: 'weapon',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', metalShard.name, 1),
  },
};
