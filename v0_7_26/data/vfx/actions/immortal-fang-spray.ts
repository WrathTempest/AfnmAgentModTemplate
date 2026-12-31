import type { VfxAction } from '../../../types/vfx';
import { immortalFangAttackSprite } from '../sprites/immortal-fang-attack';
import { mechanicalDrone } from '../materials/mechanical-drone';
export const immortalFangSprayVfx: VfxAction = {
  name: 'Immortal Fang spray',
  delivery: 'spray',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.52,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: {
    base: 16,
    perStrength: 14,
  },
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 1,
  impact: immortalFangAttackSprite,
  material: mechanicalDrone,
};
