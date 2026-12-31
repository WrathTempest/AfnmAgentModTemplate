import type { VfxAction } from '../../../types/vfx';
import { fusionFistWeaponAttackSprite } from '../sprites/fusion-fist-weapon-attack';
import { swordFlight } from '../materials/sword-flight';
export const fusionFistWeaponOrbitDiveVfx: VfxAction = {
  name: 'fist-weapon orbit-dive',
  delivery: 'orbit-dive',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.82,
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
  impact: fusionFistWeaponAttackSprite,
  material: swordFlight,
};
