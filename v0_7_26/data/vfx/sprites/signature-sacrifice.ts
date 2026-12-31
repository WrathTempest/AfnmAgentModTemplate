import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/sacrifice.png';

export const signatureSacrifice: VfxSprite = {
  name: 'sacrifice-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 109, y: 51, width: 362, height: 461 },
  pivot: { x: 288, y: 288 },
};
