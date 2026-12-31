import type { VfxSprite } from '../../../types/vfx';
import { qiLance } from './qi-lance';
import mechanicalDroneAsset from '../../../assets/vfx/choreography/neutral/mechanical-drone.png';

export const mechanicalDrone: VfxSprite = {
  name: 'mechanical-drone',
  kind: 'projectile',
  image: mechanicalDroneAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 38,
    y: 62,
    width: 235,
    height: 176,
  },
  pivot: {
    x: 160,
    y: 160,
  },
  framesPerSecond: 11,
  clock: 'battle',
  movement: {
    acceleration: 0,
    power: 1,
    spread: 80,
    flutter: 5,
    flutterSpeed: 8,
    size: 36,
    sizePerStrength: 16,
    countMultiplier: 1,
  },
  trail: qiLance,
};
