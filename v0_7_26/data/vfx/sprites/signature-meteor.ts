import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/meteor.png';

export const signatureMeteor: VfxSprite = {
  name: 'meteor-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 80, y: 91, width: 430, height: 369 },
  pivot: { x: 288, y: 288 },
};
