import type { VfxSprite } from '../../../types/vfx';
import stormburstAsset from '../../../assets/vfx/battle/cloud/animations/stormburst.png';

export const stormburstSprite: VfxSprite = {
  name: 'stormburst',
  image: stormburstAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
