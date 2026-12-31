import type { VfxAction } from '../../../types/vfx';
import { fusionBloodCloudWeaponAttackSprite } from '../sprites/fusion-blood-cloud-weapon-attack';
import { lightningStroke } from '../materials/lightning-stroke';
export const fusionBloodCloudWeaponGroundChainVfx: VfxAction = {
  name: 'blood-cloud-weapon ground-chain',
  delivery: 'ground-chain',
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
    base: 4,
    perStrength: 3,
  },
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  impact: fusionBloodCloudWeaponAttackSprite,
  material: lightningStroke,
};
