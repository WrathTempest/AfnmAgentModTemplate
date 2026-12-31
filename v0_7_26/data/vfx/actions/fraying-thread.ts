import type { VfxAction } from '../../../types/vfx';
import { silkCord } from '../materials/silk-cord';
import { silkSeverSprite } from '../sprites/silk-sever';

export const frayingThreadVfx: VfxAction = {
  name: 'Fraying Thread',
  delivery: 'binding',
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
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  size: 61,
  material: silkCord,
  impact: silkSeverSprite,
};
