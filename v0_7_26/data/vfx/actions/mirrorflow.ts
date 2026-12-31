import type { VfxAction } from '../../../types/vfx';
import { supportIllusionSprite } from '../sprites/support-illusion';

export const mirrorflowVfx: VfxAction = {
  name: 'Mirrorflow',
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
  size: 30,
  impact: supportIllusionSprite,
};
