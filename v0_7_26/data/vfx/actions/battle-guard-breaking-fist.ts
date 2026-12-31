import type { VfxAction } from '../../../types/vfx';
import { battleGuardBreakingFistSprite } from '../sprites/battle-guard-breaking-fist';

export const battleGuardBreakingFistVfx: VfxAction = {
  name: 'Guard-breaking Fist',
  delivery: 'sweep',
  material: battleGuardBreakingFistSprite,
  impact: battleGuardBreakingFistSprite,
  charge: 0.1,
  travel: 0.16,
  hold: 0.3,
  duration: 0.65,
  count: 1,
  width: 12,
  size: { base: 44, perStrength: 16 },
  impactSize: { base: 48, perStrength: 18 },
};
