import type { VfxSprite } from '../../../types/vfx';
import cinderColumnAsset from '../../../assets/vfx/choreography/neutral/cinder-column.png';

export const cinderColumn: VfxSprite = {
  name: 'cinder-column',
  kind: 'ground',
  image: cinderColumnAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 87,
    y: 25,
    width: 145,
    height: 248,
  },
  pivot: {
    x: 160,
    y: 254.72,
  },
  framesPerSecond: 11,
  clock: 'battle',
};
