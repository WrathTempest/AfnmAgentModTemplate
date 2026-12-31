import type { VfxAction } from '../../../types/vfx';
import { fusionCelestialWeaponAttackSprite } from '../sprites/fusion-celestial-weapon-attack';
import { blackRay } from '../materials/black-ray';
export const fusionCelestialWeaponBeamVfx: VfxAction = {
  name: 'celestial-weapon beam',
  lighting: { colour: '#b8b9ff' },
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
  strength: 0.5,
  impact: fusionCelestialWeaponAttackSprite,
  material: blackRay,
};
