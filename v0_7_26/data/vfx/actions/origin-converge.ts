import type { VfxAction } from '../../../types/vfx';
import { originAttackSprite } from '../sprites/origin-attack';
import { prismNeedle } from '../materials/prism-needle';
export const originConvergeVfx: VfxAction = {
  name: 'Origin converge',
  delivery: 'converge',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.95,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: {
    base: 5,
    perStrength: 5,
  },
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.3333333333333333,
  impact: originAttackSprite,
  material: prismNeedle,
};
