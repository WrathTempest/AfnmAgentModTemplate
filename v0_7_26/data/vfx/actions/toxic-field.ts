import { fungalEruption } from '../materials/fungal-eruption';
import type { VfxAction } from '../../../types/vfx';
import { toxicAttackSprite } from '../sprites/toxic-attack';
export const toxicFieldVfx: VfxAction = {
  name: 'Toxic Blossom field',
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
  material: fungalEruption,
  impact: toxicAttackSprite,
};
