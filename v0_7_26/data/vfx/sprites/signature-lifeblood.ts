import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/lifeblood.png';

export const signatureLifeblood: VfxSprite = {
  name: 'lifeblood-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 92, y: 99, width: 395, height: 376 },
  pivot: { x: 288, y: 288 },
};
