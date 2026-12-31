import type { VfxSprite } from '../../../types/vfx';
import shadowFissureAsset from '../../../assets/vfx/choreography/neutral/shadow-fissure.png';

export const shadowFissure: VfxSprite = {
  name: 'shadow-fissure',
  kind: 'ground',
  image: shadowFissureAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 67,
    y: 32,
    width: 186,
    height: 241,
  },
  pivot: {
    x: 160,
    y: 254.72,
  },
  framesPerSecond: 11,
  clock: 'battle',
};
