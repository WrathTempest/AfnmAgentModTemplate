import { goldenInfusionState } from '../../vfx/states/combatStates';
import { Buff } from '../../../types/buff';

import iconAsset from '../../../assets/techniques/fist/GoldenSeInfusion.png';

export const goldenSeInfusionBuff: Buff = {
  vfxState: goldenInfusionState,
  name: 'Golden Se Infusion',
  icon: iconAsset,
  canStack: false,
  stats: {},
  tooltip: 'Your <name>Infusions</name> are <num>+30%</num> more effective.',
  stacks: 1,
};
