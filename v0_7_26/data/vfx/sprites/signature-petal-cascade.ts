import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/petal-cascade.png';

export const signaturePetalCascade: VfxSprite = {
  name: 'petal-cascade-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 82, y: 79, width: 410, height: 396 },
  pivot: { x: 288, y: 288 },
};
