import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/arsenal.png';

export const signatureArsenal: VfxSprite = {
  name: 'arsenal-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 53, y: 64, width: 462, height: 449 },
  pivot: { x: 288, y: 288 },
};
