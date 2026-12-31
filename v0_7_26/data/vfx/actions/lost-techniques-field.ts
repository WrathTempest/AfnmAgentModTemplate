import { cinderColumn } from '../materials/cinder-column';
import type { VfxAction } from '../../../types/vfx';
import { lostTechniquesAttackSprite } from '../sprites/lost-techniques-attack';
export const lostTechniquesFieldVfx: VfxAction = {
  name: 'Lost Techniques field',
  delivery: 'field',
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.52,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: 3,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 1,
  material: cinderColumn,
  impact: lostTechniquesAttackSprite,
};
