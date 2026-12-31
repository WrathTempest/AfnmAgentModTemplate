import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/tornado.png';

export const signatureTornado: VfxSprite = {
  name: 'tornado-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 81, y: 116, width: 412, height: 334 },
  pivot: { x: 288, y: 288 },
};
