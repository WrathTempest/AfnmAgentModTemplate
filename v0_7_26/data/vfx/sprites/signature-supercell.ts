import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/supercell.png';

export const signatureSupercell: VfxSprite = {
  name: 'supercell-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 85, y: 110, width: 393, height: 351 },
  pivot: { x: 288, y: 288 },
};
