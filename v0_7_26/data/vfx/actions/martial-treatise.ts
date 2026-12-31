import type { VfxAction } from '../../../types/vfx';
import { supportEnlightenmentSprite } from '../sprites/support-enlightenment';

export const martialTreatiseVfx: VfxAction = {
  name: 'Martial Treatise',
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
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  size: 58,
  impact: supportEnlightenmentSprite,
};
