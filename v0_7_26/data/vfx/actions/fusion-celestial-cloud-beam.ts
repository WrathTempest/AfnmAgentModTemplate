import type { VfxAction } from '../../../types/vfx';
import { fusionCelestialCloudAttackSprite } from '../sprites/fusion-celestial-cloud-attack';
import { whiteRay } from '../materials/white-ray';
export const fusionCelestialCloudBeamVfx: VfxAction = {
  name: 'celestial-cloud beam',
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
  impact: fusionCelestialCloudAttackSprite,
  material: whiteRay,
};
