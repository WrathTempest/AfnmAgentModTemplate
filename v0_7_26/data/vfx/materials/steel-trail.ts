import type { VfxSprite } from '../../../types/vfx';
import steelTrailAsset from '../../../assets/vfx/battle/weapon/trails/steel-trail.png';

export const steelTrail: VfxSprite = {
  name: 'steel-trail',
  kind: 'beam',
  image: steelTrailAsset,
  columns: 1,
  rows: 1,
  frames: 1,
  framesPerSecond: 5.5,
  clock: 'real',
};
