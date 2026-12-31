import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/reservoir.png';

export const signatureReservoir: VfxSprite = {
  name: 'reservoir-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 74, y: 97, width: 429, height: 381 },
  pivot: { x: 288, y: 288 },
};
