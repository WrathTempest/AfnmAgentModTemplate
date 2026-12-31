import type { VfxSprite } from '../../../types/vfx';
import lightningAsset from '../../../assets/vfx/battle/cloud/animations/lightning.png';

export const lightningSprite: VfxSprite = {
  name: 'lightning',
  image: lightningAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
