import type { VfxSprite } from '../../../types/vfx';
import whiteRayAsset from '../../../assets/vfx/battle/celestial/beams/white-ray.png';

export const whiteRay: VfxSprite = {
  name: 'white-ray',
  kind: 'beam',
  image: whiteRayAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  registerBeam: true,
  framesPerSecond: 5.5,
  clock: 'real',
};
