import type { VfxAction } from '../../../types/vfx';
import { breathAttackSprite } from '../sprites/breath-attack';
import { qiLance } from '../materials/qi-lance';
export const breathBeamVfx: VfxAction = {
  name: 'Breath beam',
  delivery: 'beam',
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
    base: 5,
    perStrength: 5,
  },
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0,
  impact: breathAttackSprite,
  material: qiLance,
};
