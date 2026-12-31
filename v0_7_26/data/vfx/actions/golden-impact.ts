import type { VfxAction } from '../../../types/vfx';
import { goldenForce } from '../materials/golden-force';
import { goldenForceSprite } from '../sprites/golden-force';

export const goldenImpactVfx: VfxAction = {
  name: 'Golden Impact',
  lighting: { colour: '#ffc66b' },
  delivery: 'sweep',
  material: goldenForce,
  impact: goldenForceSprite,
  charge: 0.08,
  travel: 0.14,
  hold: 0.3,
  duration: 0.65,
  count: 1,
  width: 10,
  size: { base: 36, perStrength: 20 },
  impactSize: { base: 38, perStrength: 18 },
};
