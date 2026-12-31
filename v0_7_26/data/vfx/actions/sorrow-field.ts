import { waterLance } from '../materials/water-lance';
import type { VfxAction } from '../../../types/vfx';
import { sorrowAttackSprite } from '../sprites/sorrow-attack';
export const sorrowFieldVfx: VfxAction = {
  name: 'Sorrow field',
  delivery: 'rain',
  material: waterLance,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.44,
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
  impact: sorrowAttackSprite,
};
