import type { VfxAction } from '../../../types/vfx';
import { supportIllusionSprite } from '../sprites/support-illusion';

export const mirroredReserveVfx: VfxAction = {
  name: 'Mirrored Reserve',
  delivery: 'support',
  impact: supportIllusionSprite,
  charge: 0,
  travel: 0,
  hold: 0,
  duration: 0.74,
  width: 0,
  count: 1,
  size: 51,
};
