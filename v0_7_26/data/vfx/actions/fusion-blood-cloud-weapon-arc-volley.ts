import type { VfxAction } from '../../../types/vfx';
import { fusionBloodCloudWeaponAttackSprite } from '../sprites/fusion-blood-cloud-weapon-attack';
import { bloodBlade } from '../materials/blood-blade';
export const fusionBloodCloudWeaponArcVolleyVfx: VfxAction = {
  name: 'blood-cloud-weapon arc-volley',
  delivery: 'arc-volley',
  charge: {
    base: 0.04,
    perStrength: 0.03,
  },
  travel: 0.34,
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
  impact: fusionBloodCloudWeaponAttackSprite,
  material: bloodBlade,
};
