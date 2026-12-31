import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/nightfall.png';

export const signatureNightfall: VfxSprite = {
  name: 'nightfall-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 149, y: 85, width: 333, height: 402 },
  pivot: { x: 288, y: 288 },
};
