import type { VfxAction } from '../../../types/vfx';
import { fusionBlossomCelestialAttackSprite } from '../sprites/fusion-blossom-celestial-attack';
import { whiteRay } from '../materials/white-ray';
export const fusionBlossomCelestialBeamVfx: VfxAction = {
  name: 'blossom-celestial beam',
  lighting: { colour: '#fff0bf' },
  delivery: 'beam',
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
  count: {
    base: 5,
    perStrength: 5,
  },
  width: {
    base: 7,
    perStrength: 7,
  },
  strength: 0,
  impact: fusionBlossomCelestialAttackSprite,
  material: whiteRay,
};
