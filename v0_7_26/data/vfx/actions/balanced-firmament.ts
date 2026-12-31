import type { VfxAction } from '../../../types/vfx';
import { supportCelestialSprite } from '../sprites/support-celestial';

export const balancedFirmamentVfx: VfxAction = {
  name: 'Balanced Firmament',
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
  width: 8,
  strength: 0.5,
  size: 62,
  impact: supportCelestialSprite,
};
