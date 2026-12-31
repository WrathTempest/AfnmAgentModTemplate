import type { VfxAction } from '../../../types/vfx';
import { fusionFistWeaponAttackSprite } from '../sprites/fusion-fist-weapon-attack';
import { goldCut } from '../materials/gold-cut';
export const fusionFistWeaponSweepVfx: VfxAction = {
  name: 'fist-weapon sweep',
  delivery: 'sweep',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.22,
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
  impact: fusionFistWeaponAttackSprite,
  material: goldCut,
};
