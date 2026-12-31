import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/cataclysm.png';

export const signatureCataclysm: VfxSprite = {
  name: 'cataclysm-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 58, y: 94, width: 457, height: 408 },
  pivot: { x: 288, y: 288 },
};
