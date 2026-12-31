import type { VfxSprite } from '../../../types/vfx';
import imageAsset from '../../../assets/vfx/signatures/blood-lance.png';

export const bloodLance: VfxSprite = {
  name: 'blood-lance',
  image: imageAsset,
  kind: 'projectile',
  columns: 1,
  rows: 1,
  frames: 1,
};
