import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/ecliptic.png';

export const signatureEcliptic: VfxSprite = {
  name: 'ecliptic-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 92, y: 88, width: 395, height: 389 },
  pivot: { x: 288, y: 288 },
};
