import type { VfxSprite } from '../../../types/vfx';
import voidburstAsset from '../../../assets/vfx/battle/celestial/animations/voidburst.png';

export const voidburstSprite: VfxSprite = {
  name: 'voidburst',
  image: voidburstAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
