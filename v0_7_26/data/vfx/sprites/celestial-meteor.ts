import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/celestial-meteor.png';

export const celestialMeteor: VfxSprite = {
  name: 'celestial-meteor',
  image: imageAsset,
  kind: 'projectile',
  columns: 1,
  rows: 1,
  frames: 1,
  orientation: -0.6,
};
