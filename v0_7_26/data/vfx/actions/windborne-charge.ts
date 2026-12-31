import { galeBlade } from '../materials/gale-blade';
import type { VfxAction } from '../../../types/vfx';
import { windSprite } from '../sprites/wind';

export const windborneChargeVfx: VfxAction = {
  name: 'Windborne Charge',
  delivery: 'arc-volley',
  material: galeBlade,
  charge: 0.1,
  travel: 0.28,
  hold: 0.18,
  duration: 0.8,
  count: { base: 1, perStrength: 2 },
  width: 0,
  strength: 0.5,
  size: 42,
  impactSize: 42,
  impact: windSprite,
  formation: 0.08,
};
