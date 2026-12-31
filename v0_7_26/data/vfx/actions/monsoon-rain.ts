import type { VfxAction } from '../../../types/vfx';
import { monsoonAttackSprite } from '../sprites/monsoon-attack';
import { waterLance } from '../materials/water-lance';
export const monsoonRainVfx: VfxAction = {
  name: 'Monsoon rain',
  delivery: 'rain',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.9,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: {
    base: 5,
    perStrength: 5,
  },
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0,
  impact: monsoonAttackSprite,
  material: waterLance,
};
