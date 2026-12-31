import type { VfxAction } from '../../../types/vfx';
import { fusionBlossomWeaponAttackSprite } from '../sprites/fusion-blossom-weapon-attack';
import { razorPetal } from '../materials/razor-petal';
export const fusionBlossomWeaponSprayVfx: VfxAction = {
  name: 'blossom-weapon spray',
  delivery: 'spray',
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
    base: 16,
    perStrength: 14,
  },
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  impact: fusionBlossomWeaponAttackSprite,
  material: razorPetal,
};
