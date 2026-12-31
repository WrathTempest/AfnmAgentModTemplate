import type { VfxAction } from '../../../types/vfx';
import { supportMachineSprite } from '../sprites/support-machine';

export const machineWardVfx: VfxAction = {
  name: 'Machine Ward',
  delivery: 'support',
  impact: supportMachineSprite,
  charge: 0,
  travel: 0,
  hold: 0,
  duration: 0.74,
  width: 0,
  count: 1,
  size: 62,
};
