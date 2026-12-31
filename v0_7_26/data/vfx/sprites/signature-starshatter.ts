import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/starshatter.png';

export const signatureStarshatter: VfxSprite = {
  name: 'starshatter-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 50, y: 94, width: 471, height: 399 },
  pivot: { x: 288, y: 288 },
};
