import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/heartblood.png';

export const signatureHeartblood: VfxSprite = {
  name: 'heartblood-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 70, y: 112, width: 451, height: 336 },
  pivot: { x: 288, y: 288 },
};
