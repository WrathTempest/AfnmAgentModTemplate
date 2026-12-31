import { goldCut } from '../materials/gold-cut';
import type { VfxAction } from '../../../types/vfx';
import { goldburstSprite } from '../sprites/goldburst';

export const advancingPalmVfx: VfxAction = {
  name: 'Advancing Palm',
  delivery: 'sweep',
  material: goldCut,
  charge: 0.1,
  travel: 0.24,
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
  size: 34,
  impactSize: 72,
  impact: goldburstSprite,
};
