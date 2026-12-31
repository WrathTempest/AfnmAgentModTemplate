import type { VfxAction } from '../../../types/vfx';
import { fusionBloodCelestialAttackSprite } from '../sprites/fusion-blood-celestial-attack';
import { bloodBlade } from '../materials/blood-blade';
import { bloodStream } from '../materials/blood-stream';
export const fusionBloodCelestialDrainVfx: VfxAction = {
  name: 'blood-celestial drain',
  delivery: 'drain',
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
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  impact: fusionBloodCelestialAttackSprite,
  material: bloodBlade,
  trail: bloodStream,
  purpose: 'leech',
};
