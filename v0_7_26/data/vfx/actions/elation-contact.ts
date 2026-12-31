import { goldCut } from '../materials/gold-cut';
import type { VfxAction } from '../../../types/vfx';
import { elationAttackSprite } from '../sprites/elation-attack';
export const elationContactVfx: VfxAction = {
  name: 'Elation contact',
  delivery: 'sweep',
  material: goldCut,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.35,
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
  size: 34,
  impactSize: { base: 42, perStrength: 18 },
  impact: elationAttackSprite,
};
