import { bloodBlade } from '../materials/blood-blade';
import type { VfxAction } from '../../../types/vfx';
import { bloodrendSprite } from '../sprites/bloodrend';

export const scarletPursuitVfx: VfxAction = {
  name: 'Scarlet Pursuit',
  delivery: 'arc-volley',
  material: bloodBlade,
  charge: 0.1,
  travel: 0.28,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: 1.2,
  count: 3,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  size: 76,
  impact: bloodrendSprite,
};
