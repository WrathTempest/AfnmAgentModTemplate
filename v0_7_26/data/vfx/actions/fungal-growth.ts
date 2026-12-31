import type { VfxAction } from '../../../types/vfx';
import { supportFungusSprite } from '../sprites/support-fungus';

export const fungalGrowthVfx: VfxAction = {
  name: 'Fungal Growth',
  delivery: 'support',
  impact: supportFungusSprite,
  charge: 0,
  travel: 0,
  hold: 0.75,
  duration: 0.85,
  count: 1,
  width: 8,
  size: 46,
};
