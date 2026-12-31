import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/tiger.png';

export const signatureTiger: VfxSprite = {
  name: 'tiger-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 57, y: 134, width: 470, height: 331 },
  pivot: { x: 288, y: 288 },
};
