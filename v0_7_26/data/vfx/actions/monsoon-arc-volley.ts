import type { VfxAction } from '../../../types/vfx';
import { monsoonAttackSprite } from '../sprites/monsoon-attack';
import { waterLance } from '../materials/water-lance';
export const monsoonArcVolleyVfx: VfxAction = {
  name: 'Monsoon arc-volley',
  delivery: 'arc-volley',
  charge: {
    base: 0.04,
    perStrength: 0.03,
  },
  travel: 0.65,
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
  strength: 1,
  impact: monsoonAttackSprite,
  material: waterLance,
};
