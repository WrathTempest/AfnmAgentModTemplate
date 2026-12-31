import type { VfxAction } from '../../../types/vfx';
import { battleGuardiansOathSprite } from '../sprites/battle-guardians-oath';

export const battleGuardiansOathVfx: VfxAction = {
  name: "Guardian's Oath",
  delivery: 'support',
  impact: battleGuardiansOathSprite,
  charge: 0,
  travel: 0,
  hold: 0.65,
  duration: 0.8,
  count: 1,
  width: 8,
  size: { base: 49, perStrength: 10 },
};
