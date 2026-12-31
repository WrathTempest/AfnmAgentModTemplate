import type { VfxAction } from '../../../types/vfx';
import { thornNeedle } from '../materials/thorn-needle';
import { mandibleHitSprite } from '../sprites/mandible-hit';

export const barbedSpitVfx: VfxAction = {
  name: 'Barbed Spit',
  delivery: 'arc-volley',
  material: thornNeedle,
  impact: mandibleHitSprite,
  charge: 0.04,
  travel: 0.3,
  hold: 0.18,
  duration: 0.8,
  count: 1,
  width: 0,
  size: 30,
  impactSize: 38,
};
