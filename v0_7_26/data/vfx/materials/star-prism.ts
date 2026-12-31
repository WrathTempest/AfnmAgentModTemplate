import type { VfxSprite } from '../../../types/vfx';
import starPrismAsset from '../../../assets/vfx/choreography/neutral/star-prism.png';

export const starPrism: VfxSprite = {
  name: 'star-prism',
  kind: 'beam',
  image: starPrismAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  content: {
    x: 63,
    y: 35,
    width: 683,
    height: 102,
  },
  pivot: {
    x: 400,
    y: 80,
  },
  framesPerSecond: 5.5,
  clock: 'real',
};
