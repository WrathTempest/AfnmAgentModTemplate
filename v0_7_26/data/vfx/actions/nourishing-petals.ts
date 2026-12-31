import type { VfxAction } from '../../../types/vfx';
import { ivoryPetal } from '../materials/ivory-petal';
import { petalsSprite } from '../sprites/petals';

export const nourishingPetalsVfx: VfxAction = {
  name: 'Nourishing Petals',
  delivery: 'arc-volley',
  charge: 0.1,
  travel: 0.42,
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
  size: 62,
  impactSize: 62,
  material: ivoryPetal,
  impact: petalsSprite,
};
