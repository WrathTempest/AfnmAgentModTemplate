import { prismNeedle } from '../materials/prism-needle';
import type { VfxAction } from '../../../types/vfx';
import { mirrorSprite } from '../sprites/mirror';

export const stepBetweenMirrorsVfx: VfxAction = {
  name: 'Step between Mirrors',
  delivery: 'orbit-dive',
  material: prismNeedle,
  charge: 0.1,
  travel: 0.4,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: 1.2,
  count: 3,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  size: 75,
  impact: mirrorSprite,
};
