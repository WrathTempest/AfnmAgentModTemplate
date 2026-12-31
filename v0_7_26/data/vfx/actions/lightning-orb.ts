import type { VfxAction } from '../../../types/vfx';
import { lightningSprite } from '../sprites/lightning';

export const lightningOrbVfx: VfxAction = {
  name: 'Lightning Orb Discharge',
  lighting: { colour: '#78caff' },
  delivery: 'impact',
  charge: 0,
  travel: 0,
  hold: 0.45,
  duration: 0.45,
  count: 1,
  width: 2.4,
  size: 52,
  impact: lightningSprite,
};
