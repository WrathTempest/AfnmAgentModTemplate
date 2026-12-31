import type { VfxSprite } from '../../../types/vfx';
import gravityPinchAsset from '../../../assets/vfx/battle/native/animations/gravity-pinch.png';

export const gravityPinchSprite: VfxSprite = {
  name: 'gravity-pinch',
  image: gravityPinchAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  pivot: { x: 169, y: 147.8 },
};
