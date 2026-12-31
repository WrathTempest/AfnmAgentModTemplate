import type { VfxAction } from '../../../types/vfx';
import { goldenForce } from '../materials/golden-force';
import { goldenForceSprite } from '../sprites/golden-force';

export const goldenPalmVfx: VfxAction = {
  name: 'Golden Palm',
  lighting: { colour: '#ffc66b' },
  delivery: 'sweep',
  material: goldenForce,
  impact: goldenForceSprite,
  charge: 0.04,
  travel: 0.1,
  hold: 0.2,
  duration: 0.45,
  count: 1,
  width: 6,
  size: 24,
  impactSize: 28,
};
