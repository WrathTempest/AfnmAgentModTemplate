import type { VfxSprite } from '../../../types/vfx';
import sunderAsset from '../../../assets/vfx/battle/celestial/animations/sunder.png';

export const sunderSprite: VfxSprite = {
  name: 'sunder',
  image: sunderAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
