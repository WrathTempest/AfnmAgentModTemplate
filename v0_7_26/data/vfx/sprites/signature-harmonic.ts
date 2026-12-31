import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/harmonic.png';

export const signatureHarmonic: VfxSprite = {
  name: 'harmonic-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 75, y: 79, width: 433, height: 404 },
  pivot: { x: 288, y: 288 },
};
