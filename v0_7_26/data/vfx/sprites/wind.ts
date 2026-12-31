import type { VfxSprite } from '../../../types/vfx';
import windAsset from '../../../assets/vfx/battle/cloud/animations/wind.png';

export const windSprite: VfxSprite = {
  name: 'wind',
  image: windAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};
