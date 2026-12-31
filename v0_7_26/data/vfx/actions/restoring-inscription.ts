import type { VfxAction } from '../../../types/vfx';
import { inscriptionRune } from '../materials/inscription-rune';
import { jadecascadeSprite } from '../sprites/jadecascade';

export const restoringInscriptionVfx: VfxAction = {
  name: 'Restoring Inscription',
  delivery: 'arc-volley',
  charge: 0.1,
  travel: 0.4,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: 1.2,
  count: {
    base: 5,
    perStrength: 5,
  },
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  size: 56,
  impactSize: 56,
  material: inscriptionRune,
  impact: jadecascadeSprite,
};
