import type { VfxAction } from '../../../types/vfx';
import { bloodBlade } from '../materials/blood-blade';
import { bloodrendSprite } from '../sprites/bloodrend';

export const sanguineNeedleVfx: VfxAction = {
  name: 'Sanguine Needle',
  delivery: 'arc-volley',
  charge: 0.035,
  travel: 0.24,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: 1.2,
  count: {
    base: 5,
    perStrength: 5,
  },
  width: 4,
  strength: 0.5,
  size: 45,
  impactSize: 68,
  material: bloodBlade,
  impact: bloodrendSprite,
};
