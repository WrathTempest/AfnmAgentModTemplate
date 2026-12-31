import type { VfxAction } from '../../../types/vfx';
import { prismNeedle } from '../materials/prism-needle';
import { mirrorSprite } from '../sprites/mirror';

export const glassNeedleVfx: VfxAction = {
  name: 'Glass Needle',
  delivery: 'arc-volley',
  charge: 0.035,
  travel: 0.32,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 13.184420722266088,
  strength: 0.5,
  size: 43,
  impactSize: 43,
  material: prismNeedle,
  impact: mirrorSprite,
  formation: 0.08,
};
