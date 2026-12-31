import { thornNeedle } from '../materials/thorn-needle';
import type { VfxAction } from '../../../types/vfx';
import { rotSprite } from '../sprites/rot';

export const bloomspawnBiteVfx: VfxAction = {
  name: 'Bloomspawn Bite',
  delivery: 'arc-volley',
  material: thornNeedle,
  charge: 0.1,
  travel: 0.3,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: 1.2,
  count: 3,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  size: 37,
  impact: rotSprite,
};
