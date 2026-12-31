import type { VfxSprite } from '../../../types/vfx';
import thornTetherAsset from '../../../assets/vfx/choreography/blossom/thorn-tether.png';

export const thornTether: VfxSprite = {
  name: 'thorn-tether',
  kind: 'beam',
  image: thornTetherAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  registerBeam: true,
  framesPerSecond: 5.5,
  clock: 'real',
};
