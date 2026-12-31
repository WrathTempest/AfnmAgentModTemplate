import type { VfxAction } from '../../../types/vfx';
import { swordFlight } from '../materials/sword-flight';
import { steelSprite } from '../sprites/steel';

export const forgingSwordVfx: VfxAction = {
  name: 'Forging Sword',
  delivery: 'arc-volley',
  charge: 0.1,
  travel: 0.5,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 13.845206969747808,
  strength: 0.5,
  size: 46,
  impactSize: 46,
  material: swordFlight,
  impact: steelSprite,
  formation: 0.08,
};
