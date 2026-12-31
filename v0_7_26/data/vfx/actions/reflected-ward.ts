import type { VfxAction } from '../../../types/vfx';
import { prismNeedle } from '../materials/prism-needle';
import { prismHitSprite } from '../sprites/prism-hit';

export const reflectedWardVfx: VfxAction = {
  name: 'Reflected Ward',
  delivery: 'arc-volley',
  charge: 0.035,
  travel: 0.42,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 12.448676426993131,
  strength: 0.5,
  size: 43,
  impactSize: 43,
  material: prismNeedle,
  impact: prismHitSprite,
  formation: 0.08,
};
