import type { VfxSprite } from '../../../types/vfx';
import bloodrendAsset from '../../../assets/vfx/battle/blood/animations/bloodrend.png';

export const bloodrendSprite: VfxSprite = {
  name: 'bloodrend',
  image: bloodrendAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
