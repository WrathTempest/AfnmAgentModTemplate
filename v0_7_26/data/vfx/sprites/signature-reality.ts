import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/reality.png';
export const signatureReality: VfxSprite = {
  name: 'reality-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 46, y: 50, width: 481, height: 472 },
  pivot: { x: 288, y: 288 },
};
