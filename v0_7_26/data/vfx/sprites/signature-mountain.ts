import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/mountain.png';

export const signatureMountain: VfxSprite = {
  name: 'mountain-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 77, y: 90, width: 423, height: 361 },
  pivot: { x: 288, y: 288 },
};
