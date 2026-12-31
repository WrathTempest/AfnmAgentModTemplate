import type { VfxAction } from '../../../types/vfx';
import { prismNeedle } from '../materials/prism-needle';
import { mirrorSprite } from '../sprites/mirror';

export const reflectedShelterVfx: VfxAction = {
  name: 'Reflected Shelter',
  delivery: 'arc-volley',
  charge: 0.035,
  travel: 0.32,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 12.703302304641785,
  strength: 0.5,
  size: 36,
  impactSize: 36,
  material: prismNeedle,
  impact: mirrorSprite,
  formation: 0.08,
};
