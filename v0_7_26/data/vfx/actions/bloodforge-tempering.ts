import type { VfxAction } from '../../../types/vfx';
import { supportBloodSprite } from '../sprites/support-blood';

export const bloodforgeTemperingVfx: VfxAction = {
  name: 'Bloodforge Tempering',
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
  size: 48,
  impact: supportBloodSprite,
};
