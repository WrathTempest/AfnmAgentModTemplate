import type { VfxAction } from '../../../types/vfx';
import { supportWeaponSprite } from '../sprites/support-weapon';

export const temperedEdgeArrayVfx: VfxAction = {
  name: 'Tempered Edge Array',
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
  width: 3,
  strength: 0.5,
  size: 40,
  impact: supportWeaponSprite,
};
