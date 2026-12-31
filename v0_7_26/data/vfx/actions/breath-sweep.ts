import { qiLance } from '../materials/qi-lance';
import type { VfxAction } from '../../../types/vfx';
import { breathAttackSprite } from '../sprites/breath-attack';
export const breathSweepVfx: VfxAction = {
  name: 'Breath sweep',
  delivery: 'beam',
  material: qiLance,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.2,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: 1,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  impact: breathAttackSprite,
};
