import type { VfxAction } from '../../../types/vfx';
import { inscriptionRune } from '../materials/inscription-rune';
import { jadecascadeSprite } from '../sprites/jadecascade';

export const inscribedChallengeVfx: VfxAction = {
  name: 'Inscribed Challenge',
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
  size: 70,
  impactSize: 70,
  material: inscriptionRune,
  impact: jadecascadeSprite,
};
