import type { VfxSprite } from '../../../types/vfx';
import clawRakeAsset from '../../../assets/vfx/battle/native/animations/claw-rake.png';

export const clawRakeSprite: VfxSprite = {
  name: 'claw-rake',
  image: clawRakeAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  pivot: { x: 137, y: 173.48 },
};
