import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/invocation.png';

export const signatureInvocation: VfxSprite = {
  name: 'invocation-impact-sequence',
  image: imageAsset,
  kind: 'burst',

  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 81, y: 86, width: 417, height: 421 },
  pivot: { x: 288, y: 288 },
};
