import type { VfxAction } from '../../../types/vfx';
import { supportEnlightenmentSprite } from '../sprites/support-enlightenment';

export const suddenUnderstandingVfx: VfxAction = {
  name: 'Sudden Understanding',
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
  width: 7,
  strength: 0.5,
  size: 60,
  impact: supportEnlightenmentSprite,
};
