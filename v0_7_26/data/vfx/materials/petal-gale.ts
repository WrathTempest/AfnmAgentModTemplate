import type { VfxSprite } from '../../../types/vfx';
import petalGaleAsset from '../../../assets/vfx/choreography/blossom/petal-gale.png';

export const petalGale: VfxSprite = {
  name: 'petal-gale',
  kind: 'spray',
  image: petalGaleAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  content: {
    x: 66,
    y: 23,
    width: 685,
    height: 124,
  },
  pivot: {
    x: 400,
    y: 80,
  },
  framesPerSecond: 11,
  clock: 'battle',
};
