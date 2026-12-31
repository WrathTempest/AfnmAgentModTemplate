import { blackRay } from '../materials/black-ray';
import type { VfxAction } from '../../../types/vfx';
import { shadowAttackSprite } from '../sprites/shadow-attack';
export const shadowBindingVfx: VfxAction = {
  name: 'Shadow binding',
  delivery: 'binding',
  material: blackRay,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.36,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: 1,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 1,
  impact: shadowAttackSprite,
  purpose: 'control',
};
