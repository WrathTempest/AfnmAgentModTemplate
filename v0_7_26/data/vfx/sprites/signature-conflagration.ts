import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/conflagration.png';

export const signatureConflagration: VfxSprite = {
  name: 'conflagration-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 79, y: 111, width: 432, height: 348 },
  pivot: { x: 288, y: 288 },
};
