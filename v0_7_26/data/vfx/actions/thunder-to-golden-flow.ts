import type { VfxAction } from '../../../types/vfx';
import { supportCloudSprite } from '../sprites/support-cloud';

export const thunderToGoldenFlowVfx: VfxAction = {
  name: 'Thunder-to-Golden Flow',
  delivery: 'support',
  charge: 0,
  travel: 0,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: 0.74,
  count: {
    base: 5,
    perStrength: 5,
  },
  width: 4,
  strength: 0.5,
  size: 29,
  impact: supportCloudSprite,
};
