import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/unravelling.png';

export const signatureUnravelling: VfxSprite = {
  name: 'unravelling-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 86, y: 99, width: 409, height: 365 },
  pivot: { x: 288, y: 288 },
};
