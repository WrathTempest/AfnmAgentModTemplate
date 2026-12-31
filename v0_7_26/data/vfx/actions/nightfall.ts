import type { VfxAction } from '../../../types/vfx';
import { moonDiscSprite } from '../sprites/moon-disc';

export const nightfallVfx: VfxAction = {
  name: 'Nightfall',
  delivery: 'impact',
  impact: moonDiscSprite,
  charge: 0,
  travel: 0,
  hold: 0.3,
  duration: 0.65,
  width: 0,
  count: 1,
  size: 58,
  strength: 0.55,
};
