import type { VfxSprite } from '../../../types/vfx';
import goldburstAsset from '../../../assets/vfx/battle/fist/animations/goldburst.png';

export const goldburstSprite: VfxSprite = {
  name: 'goldburst',
  image: goldburstAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
