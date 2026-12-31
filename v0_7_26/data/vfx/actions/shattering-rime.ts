import type { VfxAction } from '../../../types/vfx';
import { frostDart } from '../materials/frost-dart';
import { windSprite } from '../sprites/wind';

export const shatteringRimeVfx: VfxAction = {
  name: 'Shattering Rime',
  delivery: 'arc-volley',
  charge: 0.035,
  travel: 0.36,
  hold: 0.65,
  duration: 1.85,
  count: 7,
  width: 21.751097110119908,
  strength: 0.5,
  size: 66,
  impactSize: 66,
  material: frostDart,
  impact: windSprite,
  formation: 0.14,
};
