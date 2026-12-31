import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/last-blood.png';

export const signatureLastBlood: VfxSprite = {
  name: 'last-blood-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 83, y: 103, width: 406, height: 311 },
  pivot: { x: 288, y: 288 },
};
