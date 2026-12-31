import type { VfxSprite } from '../../../types/vfx';
import sporeBreathAsset from '../../../assets/vfx/choreography/blossom/spore-breath.png';

export const sporeBreath: VfxSprite = {
  name: 'spore-breath',
  kind: 'spray',
  image: sporeBreathAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  content: {
    x: 145,
    y: 146,
    width: 548,
    height: 249,
  },
  pivot: {
    x: 400,
    y: 272,
  },
  framesPerSecond: 11,
  clock: 'battle',
};
