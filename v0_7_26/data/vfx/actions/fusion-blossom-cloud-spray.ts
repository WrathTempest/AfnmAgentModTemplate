import type { VfxAction } from '../../../types/vfx';
import { fusionBlossomCloudAttackSprite } from '../sprites/fusion-blossom-cloud-attack';
import { petalGale } from '../materials/petal-gale';
export const fusionBlossomCloudSprayVfx: VfxAction = {
  name: 'blossom-cloud spray',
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
  strength: 0,
  impact: fusionBlossomCloudAttackSprite,
  material: petalGale,
};
