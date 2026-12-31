import type { VfxSprite } from '../../../types/vfx';
import emberFanAsset from '../../../assets/vfx/choreography/neutral/ember-fan.png';

export const emberFan: VfxSprite = {
  name: 'ember-fan',
  kind: 'spray',
  image: emberFanAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  content: {
    x: 70,
    y: 14,
    width: 678,
    height: 138,
  },
  pivot: {
    x: 400,
    y: 80,
  },
  framesPerSecond: 11,
  clock: 'battle',
};
