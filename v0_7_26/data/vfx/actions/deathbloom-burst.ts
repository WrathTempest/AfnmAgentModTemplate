import type { VfxAction } from '../../../types/vfx';
import { rotSprite } from '../sprites/rot';

export const deathbloomBurstVfx: VfxAction = {
  name: 'Deathbloom Burst',
  delivery: 'impact',
  impact: rotSprite,
  charge: 0,
  travel: 0,
  hold: 0.65,
  duration: 0.75,
  count: 1,
  width: 12,
  size: 68,
};
