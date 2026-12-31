import type { VfxAction } from '../../../types/vfx';
import { immortalFangAttackSprite } from '../sprites/immortal-fang-attack';
import { mechanicalDrone } from '../materials/mechanical-drone';
export const immortalFangArcVolleyVfx: VfxAction = {
  name: 'Immortal Fang arc-volley',
  delivery: 'arc-volley',
  charge: {
    base: 0.04,
    perStrength: 0.03,
  },
  travel: 0.62,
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
  impact: immortalFangAttackSprite,
  material: mechanicalDrone,
};
