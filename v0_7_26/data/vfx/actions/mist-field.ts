import { qiLance } from '../materials/qi-lance';
import type { VfxAction } from '../../../types/vfx';
import { mistAttackSprite } from '../sprites/mist-attack';
export const mistFieldVfx: VfxAction = {
  name: 'Mist field',
  delivery: 'beam',
  material: qiLance,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.32,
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
  impact: mistAttackSprite,
};
