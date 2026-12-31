import type { VfxAction } from '../../../types/vfx';
import { fusionCelestialCloudAttackSprite } from '../sprites/fusion-celestial-cloud-attack';
import { frostDart } from '../materials/frost-dart';
export const fusionCelestialCloudRainVfx: VfxAction = {
  name: 'celestial-cloud rain',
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
  impact: fusionCelestialCloudAttackSprite,
  material: frostDart,
};
