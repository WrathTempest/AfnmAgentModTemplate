import type { VfxSprite } from '../../../types/vfx';
import rootRampartAsset from '../../../assets/vfx/choreography/neutral/root-rampart.png';

export const rootRampart: VfxSprite = {
  name: 'root-rampart',
  kind: 'ground',
  image: rootRampartAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 86,
    y: 77,
    width: 149,
    height: 215,
  },
  pivot: {
    x: 160,
    y: 270.08000000000004,
  },
  framesPerSecond: 11,
  clock: 'battle',
};
