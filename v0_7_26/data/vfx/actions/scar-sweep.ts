import { bloodBlade } from '../materials/blood-blade';
import type { VfxAction } from '../../../types/vfx';
import { scarAttackSprite } from '../sprites/scar-attack';
export const scarSweepVfx: VfxAction = {
  name: 'Scar sweep',
  delivery: 'arc-volley',
  material: bloodBlade,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.3,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: 3,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0,
  impact: scarAttackSprite,
};
