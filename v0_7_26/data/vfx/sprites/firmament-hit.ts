import type { VfxSprite } from '../../../types/vfx';
import firmamentHitAsset from '../../../assets/vfx/battle/native/animations/firmament-hit.png';

export const firmamentHitSprite: VfxSprite = {
  name: 'firmament-hit',
  image: firmamentHitAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  pivot: { x: 168, y: 222.2 },
};
