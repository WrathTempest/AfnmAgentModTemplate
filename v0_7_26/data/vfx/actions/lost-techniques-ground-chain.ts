import type { VfxAction } from '../../../types/vfx';
import { lostTechniquesAttackSprite } from '../sprites/lost-techniques-attack';
import { cinderColumn } from '../materials/cinder-column';
export const lostTechniquesGroundChainVfx: VfxAction = {
  name: 'Lost Techniques ground-chain',
  delivery: 'ground-chain',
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
    base: 4,
    perStrength: 3,
  },
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0,
  impact: lostTechniquesAttackSprite,
  material: cinderColumn,
};
