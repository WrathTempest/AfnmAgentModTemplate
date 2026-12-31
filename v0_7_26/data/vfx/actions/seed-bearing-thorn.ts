import type { VfxAction } from '../../../types/vfx';
import { thornNeedle } from '../materials/thorn-needle';
import { petalsSprite } from '../sprites/petals';

export const seedBearingThornVfx: VfxAction = {
  name: 'Seed-bearing Thorn',
  delivery: 'arc-volley',
  charge: 0.035,
  travel: 0.28,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 13.632331253245203,
  strength: 0.5,
  size: 56,
  impactSize: 56,
  material: thornNeedle,
  impact: petalsSprite,
  formation: 0.08,
};
