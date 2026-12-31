import type { VfxSprite } from '../../../types/vfx';
import { bloodStream } from './blood-stream';
import bloodBladeAsset from '../../../assets/vfx/choreography/hybrid/blood-blade.png';

export const bloodBlade: VfxSprite = {
  name: 'blood-blade',
  kind: 'projectile',
  image: bloodBladeAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 30,
    y: 108,
    width: 260,
    height: 106,
  },
  pivot: {
    x: 160,
    y: 160,
  },
  framesPerSecond: 11,
  clock: 'battle',
  movement: {
    acceleration: 0.35,
    power: 1,
    spread: 60,
    flutter: 0,
    flutterSpeed: 8,
    size: 36,
    sizePerStrength: 16,
    countMultiplier: 1,
  },
  trail: bloodStream,
};
