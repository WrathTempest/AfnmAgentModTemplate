import type { VfxAction } from '../../../types/vfx';
import { blackRay } from '../materials/black-ray';
import { sunderSprite } from '../sprites/sunder';

export const blackHeavenPrisonVfx: VfxAction = {
  name: 'Black Heaven Prison',
  delivery: 'binding',
  charge: 0.1,
  travel: 0.18,
  hold: 0.65,
  duration: 1.85,
  count: 7,
  width: 19.11876585687471,
  strength: 0.5,
  size: 48,
  material: blackRay,
  impact: sunderSprite,
  formation: 0.14,
};
