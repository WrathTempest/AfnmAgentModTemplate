import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/tribulation.png';

export const signatureTribulation: VfxSprite = {
  name: 'tribulation-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 132, y: 96, width: 330, height: 383 },
  pivot: { x: 288, y: 288 },
};
