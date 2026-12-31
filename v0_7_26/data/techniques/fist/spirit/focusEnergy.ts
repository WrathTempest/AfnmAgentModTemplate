import { focusState } from '../../../vfx/states/combatStates';
import { Technique } from '../../../../types';

import icon from '../../../../assets/techniques/fist/focusEnergy.png';

export const focusedEnergyName = 'Focused Energy';

export const focusEnergy: Technique = {
  name: 'Focus Energy',
  icon: icon,
  type: 'fist',
  realm: 'pillarCreation',
  dropletCost: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: focusedEnergyName,
        icon,
        vfxState: focusState,
        canStack: true,
        stats: {
          critchance: {
            value: 25,
            stat: undefined,
          },
          critmultiplier: {
            value: 50,
            stat: undefined,
          },
          overcrit: {
            value: 10,
            stat: undefined,
          },
        },
        afterTechniqueEffects: [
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
        value: 1,
        stat: undefined,
        multiplyByStanceLength: true,
      },
    },
  ],
  upgradeMasteries: {},
};
