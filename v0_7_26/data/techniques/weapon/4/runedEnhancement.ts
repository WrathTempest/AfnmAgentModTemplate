import { runedState } from '../../../vfx/states/combatStates';
import { Technique } from '../../../../types/technique';
import { metalShard } from '../weapon';

import icon from '../../../../assets/techniques/weapon/runedEnhancement.png';

export const runedEnhancement: Technique = {
  name: 'Runed Enhancement',
  icon: icon,
  type: 'weapon',
  realm: 'coreFormation',
  dropletCost: 1,
  costs: [
    {
      buff: metalShard,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        vfxState: runedState,
        name: 'Runed Enhancement',
        icon: icon,
        canStack: true,
        stats: {
          power: {
            value: 0.18,
            stat: 'power',
            scaling: 'stacks',
          },
          critchance: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
