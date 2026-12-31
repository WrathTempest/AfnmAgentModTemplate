import { goldCut } from '../materials/gold-cut';
import type { VfxAction } from '../../../types/vfx';
import { goldburstSprite } from '../sprites/goldburst';

export const tigerAtTheGateVfx: VfxAction = {
  name: 'Tiger at the Gate',
  delivery: 'sweep',
  material: goldCut,
  charge: 0.1,
  travel: 0.28,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: 1.2,
  count: 1,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  size: 42,
  impactSize: 79,
  impact: goldburstSprite,
};
