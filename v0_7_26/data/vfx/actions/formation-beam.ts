import type { VfxAction } from '../../../types/vfx';
import { formationAttackSprite } from '../sprites/formation-attack';
import { jadeConduit } from '../materials/jade-conduit';
export const formationBeamVfx: VfxAction = {
  name: 'Formation beam',
  delivery: 'beam',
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
  count: {
    base: 5,
    perStrength: 5,
  },
  width: {
    base: 3,
    perStrength: 5,
  },
  strength: 0.5,
  impact: formationAttackSprite,
  material: jadeConduit,
};
