import { rootRampart } from '../materials/root-rampart';
import type { VfxAction } from '../../../types/vfx';
import { growthAttackSprite } from '../sprites/growth-attack';
export const growthFieldVfx: VfxAction = {
  name: 'Growth field',
  delivery: 'field',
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
  count: 3,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  material: rootRampart,
  impact: growthAttackSprite,
};
