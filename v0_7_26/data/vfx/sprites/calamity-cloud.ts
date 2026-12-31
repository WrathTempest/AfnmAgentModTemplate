import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/animated/calamity-cloud.png';

export const calamityCloudSprite: VfxSprite = {
  name: 'calamity-cloud',
  image: imageAsset,
  kind: 'aura',
  columns: 6,
  rows: 1,
  frames: 6,
  content: { x: 54, y: 159, width: 469, height: 261 },
  // Register the suspended water bead as both the overhead anchor and muzzle.
  pivot: { x: 288, y: 389 },
  framesPerSecond: 4,
};
