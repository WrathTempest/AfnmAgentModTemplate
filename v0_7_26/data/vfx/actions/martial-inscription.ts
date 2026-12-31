import type { VfxAction } from '../../../types/vfx';
import { steelTrail } from '../materials/steel-trail';
import { steelSprite } from '../sprites/steel';

export const martialInscriptionVfx: VfxAction = {
  name: 'Martial Inscription',
  delivery: 'beam',
  charge: 0.1,
  travel: 0.18,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: 1.2,
  count: {
    base: 5,
    perStrength: 5,
  },
  width: 3,
  strength: 0.5,
  size: 24,
  impactSize: 24,
  material: steelTrail,
  impact: steelSprite,
};
