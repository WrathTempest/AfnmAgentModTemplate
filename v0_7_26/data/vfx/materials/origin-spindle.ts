import type { VfxSprite } from '../../../types/vfx';
import originSpindleAsset from '../../../assets/vfx/choreography/origin/origin-spindle.png';

export const originSpindle: VfxSprite = {
  name: 'origin-spindle',
  kind: 'beam',
  image: originSpindleAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  content: {
    x: 24,
    y: 23,
    width: 752,
    height: 125,
  },
  pivot: {
    x: 400,
    y: 80,
  },
  framesPerSecond: 5.5,
  clock: 'real',
};
