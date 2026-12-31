import type { VfxAction } from '../../../types/vfx';
import { frostDart } from '../materials/frost-dart';
import { frostSprite } from '../sprites/frost';

export const whiteoutVfx: VfxAction = {
  name: 'Whiteout',
  delivery: 'rain',
  charge: 0.18,
  travel: 0.8,
  hold: 0.4,
  duration: 1.5,
  count: 5,
  width: 18,
  size: 80,
  impactSize: 80,
  material: frostDart,
  impact: frostSprite,
};
