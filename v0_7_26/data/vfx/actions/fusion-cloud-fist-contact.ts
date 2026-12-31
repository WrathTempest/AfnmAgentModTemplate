import { lightningStroke } from '../materials/lightning-stroke';
import type { VfxAction } from '../../../types/vfx';
import { fusionCloudFistAttackSprite } from '../sprites/fusion-cloud-fist-attack';
export const fusionCloudFistContactVfx: VfxAction = {
  name: 'cloud-fist contact',
  delivery: 'ground-chain',
  material: lightningStroke,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.35,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: 4,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 1,
  size: 48,
  impactSize: 60,
  impact: fusionCloudFistAttackSprite,
};
