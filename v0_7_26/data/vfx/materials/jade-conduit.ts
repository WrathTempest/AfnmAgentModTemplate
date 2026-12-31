import type { VfxSprite } from '../../../types/vfx';
import jadeConduitAsset from '../../../assets/vfx/battle/enlightenment/beams/jade-conduit.png';

export const jadeConduit: VfxSprite = {
  name: 'jade-conduit',
  kind: 'beam',
  image: jadeConduitAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  registerBeam: true,
  framesPerSecond: 5.5,
  clock: 'real',
};
