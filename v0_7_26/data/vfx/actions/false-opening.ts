import type { VfxAction } from '../../../types/vfx';
import { prismNeedle } from '../materials/prism-needle';
import { mirrorSprite } from '../sprites/mirror';

export const falseOpeningVfx: VfxAction = {
  name: 'False Opening',
  delivery: 'orbit-dive',
  charge: 0.1,
  travel: 0.6,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 12.948317332742478,
  strength: 0.5,
  size: 45,
  impactSize: 45,
  material: prismNeedle,
  impact: mirrorSprite,
  formation: 0.08,
};
