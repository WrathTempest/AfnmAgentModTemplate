import { Technique } from '../../../../types/technique';
import { serratedState } from '../../../vfx/states/combatStates';
import { razorBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/serratedtransmutation.png';
import { Buff } from '../../../../types/buff';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const serratedBlossom: Buff = {
  vfxState: serratedState,
  name: 'Serrated Blossom',
  icon: icon,
  type: 'blossom',
  canStack: false,
  stats: undefined,
  isDroplet: true,
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.09,
        stat: 'power',
        scaling: razorBlossom.name,
        upgradeKey: 'power',
      },
    },
  ],
  stacks: 1,
};

export const serratedTransmutation: Technique = {
  name: 'Serrated Transmutation',
  icon: icon,
  type: 'blossom',
  realm: 'coreFormation',
  dropletCost: 3,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: serratedBlossom,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
