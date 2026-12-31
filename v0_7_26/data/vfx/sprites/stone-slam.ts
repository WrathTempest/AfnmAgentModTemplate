import type { VfxSprite } from '../../../types/vfx';
import stoneSlamAsset from '../../../assets/vfx/battle/native/animations/stone-slam.png';

export const stoneSlamSprite: VfxSprite = {
  name: 'stone-slam',
  image: stoneSlamAsset,
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
  pivot: { x: 148, y: 216.44 },
};
