import type { VfxAction } from '../../../types/vfx';
import { swordFlight } from '../materials/sword-flight';
import { steelSprite } from '../sprites/steel';

export const brandingBladeVfx: VfxAction = {
  name: 'Branding Blade',
  delivery: 'arc-volley',
  charge: 0.1,
  travel: 0.48,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 13.845206969747808,
  strength: 0.5,
  size: 30,
  impactSize: 30,
  material: swordFlight,
  impact: steelSprite,
  formation: 0.08,
};
