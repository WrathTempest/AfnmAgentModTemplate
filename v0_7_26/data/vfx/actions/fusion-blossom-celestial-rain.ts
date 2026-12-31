import type { VfxAction } from '../../../types/vfx';
import { fusionBlossomCelestialAttackSprite } from '../sprites/fusion-blossom-celestial-attack';
import { ivoryPetal } from '../materials/ivory-petal';
export const fusionBlossomCelestialRainVfx: VfxAction = {
  name: 'blossom-celestial rain',
  delivery: 'rain',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.9,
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
  impact: fusionBlossomCelestialAttackSprite,
  material: ivoryPetal,
};
