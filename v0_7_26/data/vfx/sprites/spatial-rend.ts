import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/spatial-rend.png';

export const spatialRendSprite: VfxSprite = {
  name: 'spatial-rend',
  image: imageAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 122, y: 88, width: 330, height: 392 },
  pivot: { x: 288, y: 288 },
};
