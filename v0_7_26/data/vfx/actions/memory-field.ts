import { inscriptionRune } from '../materials/inscription-rune';
import type { VfxAction } from '../../../types/vfx';
import { memoryAttackSprite } from '../sprites/memory-attack';
export const memoryFieldVfx: VfxAction = {
  name: 'Memory field',
  delivery: 'converge',
  material: inscriptionRune,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.38,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: 4,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 1,
  impact: memoryAttackSprite,
};
