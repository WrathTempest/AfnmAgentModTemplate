import type { VfxAction } from '../../../types/vfx';
import { frostPrism } from '../materials/frost-prism';
import { frostSprite } from '../sprites/frost';

export const glacialCrushVfx: VfxAction = {
  name: 'Glacial Crush',
  delivery: 'rain',
  charge: 0.1,
  travel: 0.5,
  hold: 0.35,
  duration: 1,
  count: 1,
  width: 14,
  size: 54,
  impactSize: 54,
  material: frostPrism,
  impact: frostSprite,
};
