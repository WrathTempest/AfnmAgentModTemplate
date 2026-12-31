import type { VfxSprite } from '../../../types/vfx';
import marrowSpireAsset from '../../../assets/vfx/choreography/neutral/marrow-spire.png';

export const marrowSpire: VfxSprite = {
  name: 'marrow-spire',
  kind: 'ground',
  image: marrowSpireAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 77,
    y: 38,
    width: 161,
    height: 238,
  },
  pivot: {
    x: 160,
    y: 254.72,
  },
  framesPerSecond: 11,
  clock: 'battle',
};
