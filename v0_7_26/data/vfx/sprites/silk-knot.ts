import type { VfxSprite } from '../../../types/vfx';
import silkKnotAsset from '../../../assets/vfx/battle/fate/animations/silk-knot.png';

export const silkKnotSprite: VfxSprite = {
  name: 'silk-knot',
  image: silkKnotAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
