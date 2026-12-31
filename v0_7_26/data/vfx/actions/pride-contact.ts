import { goldCut } from '../materials/gold-cut';
import type { VfxAction } from '../../../types/vfx';
import { prideAttackSprite } from '../sprites/pride-attack';
export const prideContactVfx: VfxAction = {
  name: 'Pride contact',
  delivery: 'sweep',
  material: goldCut,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.34,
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
  strength: 0.5,
  size: 38,
  impactSize: { base: 42, perStrength: 18 },
  impact: prideAttackSprite,
};
