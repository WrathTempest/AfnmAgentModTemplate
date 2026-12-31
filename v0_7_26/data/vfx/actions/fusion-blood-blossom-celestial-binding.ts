import type { VfxAction } from '../../../types/vfx';
import { fusionBloodBlossomCelestialAttackSprite } from '../sprites/fusion-blood-blossom-celestial-attack';
import { thornTether } from '../materials/thorn-tether';
export const fusionBloodBlossomCelestialBindingVfx: VfxAction = {
  name: 'blood-blossom-celestial binding',
  delivery: 'binding',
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
  impact: fusionBloodBlossomCelestialAttackSprite,
  material: thornTether,
  purpose: 'control',
};
