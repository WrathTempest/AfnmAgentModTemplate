import { bloodStream } from '../materials/blood-stream';
import type { VfxAction } from '../../../types/vfx';
import { fusionBloodFistAttackSprite } from '../sprites/fusion-blood-fist-attack';
export const fusionBloodFistSweepVfx: VfxAction = {
  name: 'blood-fist sweep',
  delivery: 'beam',
  material: bloodStream,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.26,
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
  strength: 0,
  impact: fusionBloodFistAttackSprite,
};
