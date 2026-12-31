import { fungalEruption } from '../materials/fungal-eruption';
import type { VfxAction } from '../../../types/vfx';
import { fatalAttackSprite } from '../sprites/fatal-attack';
export const fatalFieldVfx: VfxAction = {
  name: 'Fatal Flora field',
  delivery: 'ground-chain',
  material: fungalEruption,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.4,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: 5,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 1,
  size: 46,
  impactSize: { base: 42, perStrength: 18 },
  impact: fatalAttackSprite,
};
