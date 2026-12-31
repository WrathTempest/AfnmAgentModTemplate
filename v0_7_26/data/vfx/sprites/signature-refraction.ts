import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/refraction.png';

export const signatureRefraction: VfxSprite = {
  name: 'refraction-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 111, y: 130, width: 375, height: 329 },
  pivot: { x: 288, y: 288 },
};
