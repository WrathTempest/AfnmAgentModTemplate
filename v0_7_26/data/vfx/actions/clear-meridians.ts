import type { VfxAction } from '../../../types/vfx';
import { supportEnlightenmentSprite } from '../sprites/support-enlightenment';

export const clearMeridiansVfx: VfxAction = {
  name: 'Clear Meridians',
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
  width: 10,
  strength: 0.5,
  size: 51,
  impact: supportEnlightenmentSprite,
};
