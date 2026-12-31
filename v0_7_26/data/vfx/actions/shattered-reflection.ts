import type { VfxAction } from '../../../types/vfx';
import { prismNeedle } from '../materials/prism-needle';
import { mirrorSprite } from '../sprites/mirror';

export const shatteredReflectionVfx: VfxAction = {
  name: 'Shattered Reflection',
  delivery: 'rain',
  charge: 0.1,
  travel: 0.82,
  hold: 0.65,
  duration: 1.85,
  count: 7,
  width: 20.68442072226609,
  strength: 0.5,
  size: 84,
  impactSize: 84,
  material: prismNeedle,
  impact: mirrorSprite,
  formation: 0.14,
};
