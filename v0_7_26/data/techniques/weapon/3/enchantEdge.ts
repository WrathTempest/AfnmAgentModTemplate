import { enchantedState } from '../../../vfx/states/combatStates';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { metalShard } from '../weapon';

import icon from '../../../../assets/techniques/weapon/enchantEdge.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

const enchantEdgeBuff: Buff = {
  vfxState: enchantedState,
  name: 'Enchant Edge',
  icon: icon,
  canStack: true,
  stats: {
    critchance: {
      value: 15,
      stat: undefined,
    },
  },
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
};

export const enchantEdge: Technique = {
  name: 'Enchant Edge',
  icon: icon,
  type: 'weapon',
  realm: 'qiCondensation',
  costs: [
    {
      buff: metalShard,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: enchantEdgeBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', enchantEdgeBuff.name, 1),
  },
};
