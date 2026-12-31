import type { VfxAction } from '../../../types/vfx';
import { fusionBloodCelestialAttackSprite } from '../sprites/fusion-blood-celestial-attack';
import { bloodBlade } from '../materials/blood-blade';
export const fusionBloodCelestialRainVfx: VfxAction = {
  name: 'blood-celestial rain',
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
  strength: 1,
  impact: fusionBloodCelestialAttackSprite,
  material: bloodBlade,
};
