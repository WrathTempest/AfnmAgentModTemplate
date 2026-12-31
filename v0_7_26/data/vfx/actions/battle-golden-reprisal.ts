import type { VfxAction } from '../../../types/vfx';
import { battleGoldenReprisalSprite } from '../sprites/battle-golden-reprisal';

export const battleGoldenReprisalVfx: VfxAction = {
  name: 'Golden Reprisal',
  delivery: 'support',
  impact: battleGoldenReprisalSprite,
  charge: 0,
  travel: 0,
  hold: 0.7,
  duration: 0.85,
  count: 1,
  width: 8,
  size: { base: 52, perStrength: 8 },
};
