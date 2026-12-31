import { marrowSpire } from '../materials/marrow-spire';
import type { VfxAction } from '../../../types/vfx';
import { marrowAttackSprite } from '../sprites/marrow-attack';
export const marrowContactVfx: VfxAction = {
  name: 'Marrow contact',
  delivery: 'ground-chain',
  material: marrowSpire,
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
  count: 4,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 1,
  size: 46,
  impactSize: 60,
  impact: marrowAttackSprite,
};
