import type { VfxSprite } from '../../../types/vfx';
import blackRayAsset from '../../../assets/vfx/battle/celestial/beams/black-ray.png';

export const blackRay: VfxSprite = {
  name: 'black-ray',
  kind: 'beam',
  image: blackRayAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  registerBeam: true,
  framesPerSecond: 5.5,
  clock: 'real',
};
