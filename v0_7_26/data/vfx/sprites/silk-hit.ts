import type { VfxSprite } from '../../../types/vfx';
import silkHitAsset from '../../../assets/vfx/battle/fate/animations/silk-hit.png';

export const silkHitSprite: VfxSprite = {
  name: 'silk-hit',
  image: silkHitAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
