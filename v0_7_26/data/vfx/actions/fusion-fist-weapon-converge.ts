import type { VfxAction } from '../../../types/vfx';
import { fusionFistWeaponAttackSprite } from '../sprites/fusion-fist-weapon-attack';
import { swordFlight } from '../materials/sword-flight';
export const fusionFistWeaponConvergeVfx: VfxAction = {
  name: 'fist-weapon converge',
  delivery: 'converge',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.95,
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
  impact: fusionFistWeaponAttackSprite,
  material: swordFlight,
};
