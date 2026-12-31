import type { VfxAction } from '../../../types/vfx';
import { supportWeaponSprite } from '../sprites/support-weapon';

export const bladeToThunderInscriptionVfx: VfxAction = {
  name: 'Blade-to-Thunder Inscription',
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
  size: 38,
  impact: supportWeaponSprite,
};
