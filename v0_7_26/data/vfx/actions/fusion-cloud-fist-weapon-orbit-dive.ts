import type { VfxAction } from '../../../types/vfx';
import { fusionCloudFistWeaponAttackSprite } from '../sprites/fusion-cloud-fist-weapon-attack';
import { swordFlight } from '../materials/sword-flight';
export const fusionCloudFistWeaponOrbitDiveVfx: VfxAction = {
  name: 'cloud-fist-weapon orbit-dive',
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
  strength: 0,
  impact: fusionCloudFistWeaponAttackSprite,
  material: swordFlight,
};
