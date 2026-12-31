import { waterLance } from '../materials/water-lance';
import type { VfxAction } from '../../../types/vfx';
import { sorrowAttackSprite } from '../sprites/sorrow-attack';
export const sorrowSweepVfx: VfxAction = {
  name: 'Sorrow sweep',
  delivery: 'arc-volley',
  material: waterLance,
  charge: {
    base: 0.16,
    perStrength: 0.1,
  },
  travel: 0.34,
  hold: {
    base: 0.85,
    perStrength: 0.55,
  },
  duration: {
    base: 2.1,
    perStrength: 0.9,
  },
  count: 2,
  width: {
    base: 8,
    perStrength: 15,
  },
  strength: 0.5,
  impact: sorrowAttackSprite,
};
