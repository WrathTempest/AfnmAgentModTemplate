import type { VfxAction } from '../../../types/vfx';
import { goldenBarrierSprite } from '../sprites/golden-barrier';

export const goldenGuardVfx: VfxAction = {
  name: 'Golden Guard',
  lighting: { colour: '#ffc66b' },
  delivery: 'support',
  impact: goldenBarrierSprite,
  charge: 0,
  travel: 0,
  hold: 0.5,
  duration: 0.65,
  count: 1,
  width: 6,
  size: { base: 36, perStrength: 16 },
};
