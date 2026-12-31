import type { VfxAction } from '../../../types/vfx';
import { fusionCelestialFistAttackSprite } from '../sprites/fusion-celestial-fist-attack';
import { goldCut } from '../materials/gold-cut';
export const fusionCelestialFistSweepVfx: VfxAction = {
  name: 'celestial-fist sweep',
  delivery: 'sweep',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.22,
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
  strength: 0.5,
  impact: fusionCelestialFistAttackSprite,
  material: goldCut,
};
