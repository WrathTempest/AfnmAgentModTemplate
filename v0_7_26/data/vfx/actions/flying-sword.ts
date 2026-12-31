import type { VfxAction } from '../../../types/vfx';
import { swordFlight } from '../materials/sword-flight';
import { prismHitSprite } from '../sprites/prism-hit';

export const flyingSwordVfx: VfxAction = {
  name: 'Flying Sword',
  delivery: 'arc-volley',
  charge: 0.035,
  travel: 0.38,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 14.25109711011991,
  strength: 0.5,
  size: 31,
  impactSize: 31,
  material: swordFlight,
  impact: prismHitSprite,
  formation: 0.08,
};
