import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/vicious-bloom.png';

export const signatureViciousBloom: VfxSprite = {
  name: 'vicious-bloom-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 80, y: 76, width: 427, height: 418 },
  pivot: { x: 288, y: 288 },
};
