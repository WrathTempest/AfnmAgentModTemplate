import { prismNeedle } from '../materials/prism-needle';
import type { VfxAction } from '../../../types/vfx';
import { mirrorSprite } from '../sprites/mirror';

export const brokenSightVfx: VfxAction = {
  name: 'Broken Sight',
  delivery: 'converge',
  material: prismNeedle,
  charge: 0.1,
  travel: 0.38,
  hold: 0.65,
  duration: 1.85,
  count: 3,
  width: 14,
  strength: 0.5,
  size: 35,
  impact: mirrorSprite,
  formation: 0.14,
};
