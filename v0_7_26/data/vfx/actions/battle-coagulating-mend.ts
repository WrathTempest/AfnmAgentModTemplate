import type { VfxAction } from '../../../types/vfx';
import { battleCoagulatingMendSprite } from '../sprites/battle-coagulating-mend';

export const battleCoagulatingMendVfx: VfxAction = {
  name: 'Coagulating Mend',
  delivery: 'support',
  impact: battleCoagulatingMendSprite,
  charge: 0,
  travel: 0,
  hold: 0.85,
  duration: 1,
  count: 1,
  width: 8,
  size: 52,
};
