import { shadowFissure } from '../materials/shadow-fissure';
import type { VfxAction } from '../../../types/vfx';
import { shadowAttackSprite } from '../sprites/shadow-attack';
export const shadowFieldVfx: VfxAction = {
  name: 'Shadow field',
  delivery: 'field',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.52,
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
  strength: 0.5,
  material: shadowFissure,
  impact: shadowAttackSprite,
};
