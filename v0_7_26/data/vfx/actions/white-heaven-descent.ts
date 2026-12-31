import type { VfxAction } from '../../../types/vfx';
import { supportCelestialSprite } from '../sprites/support-celestial';

export const whiteHeavenDescentVfx: VfxAction = {
  name: 'White Heaven Descent',
  lighting: { colour: '#fff0bf' },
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
  size: 51,
  impact: supportCelestialSprite,
};
