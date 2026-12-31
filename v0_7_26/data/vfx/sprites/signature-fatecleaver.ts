import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/fatecleaver.png';

export const signatureFatecleaver: VfxSprite = {
  name: 'fatecleaver-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 64, y: 75, width: 461, height: 386 },
  pivot: { x: 288, y: 288 },
};
