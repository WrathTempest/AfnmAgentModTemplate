import type { VfxAction } from '../../../types/vfx';
import { fusionBlossomCloudAttackSprite } from '../sprites/fusion-blossom-cloud-attack';
import { peachPetal } from '../materials/peach-petal';
export const fusionBlossomCloudRainVfx: VfxAction = {
  name: 'blossom-cloud rain',
  delivery: 'rain',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.9,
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
  impact: fusionBlossomCloudAttackSprite,
  material: peachPetal,
};
