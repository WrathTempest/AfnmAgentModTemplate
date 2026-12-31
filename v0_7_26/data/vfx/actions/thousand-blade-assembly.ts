import type { VfxAction } from '../../../types/vfx';
import { swordFlight } from '../materials/sword-flight';
import { steelSprite } from '../sprites/steel';

export const thousandBladeAssemblyVfx: VfxAction = {
  name: 'Thousand-blade Assembly',
  delivery: 'orbit-dive',
  charge: 0.1,
  travel: 0.82,
  hold: 0.65,
  duration: 1.85,
  count: 7,
  width: 20.448317332742477,
  strength: 0.5,
  size: 74,
  impactSize: 74,
  material: swordFlight,
  impact: steelSprite,
  formation: 0.14,
};
