import { failsafeState } from '../../../../vfx/states/combatStates';
import { rescueVfx } from '../../../../vfx/signatures/gapProfiles';
import { Technique } from '../../../../../types';
import { qiVial } from '../qiVial';

import icon from '../../../../../assets/techniques/none/failsafeProtocol.png';

export const failsafeProtocol: Technique = {
  vfxPriority: 'featured',
  name: 'Failsafe Protocol',
  icon,
  type: 'none',
  noneType: 'Immortal Fang',
  realm: 'pillarCreation',
  dropletCost: 9,
  maxInstances: 1,
  costs: [
    {
      buff: qiVial,
      amount: 9,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        vfxRescue: [rescueVfx],
        vfxState: failsafeState,
        name: 'Failsafe Protocol',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'If you would fall to <num>0</num> or less health, instead restore to <num>25%</num> of your max health and become immune to all damage except <name>True Damage</name> until the end of the round. Then, remove this buff.',
        endurePercent: 0.25,
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
