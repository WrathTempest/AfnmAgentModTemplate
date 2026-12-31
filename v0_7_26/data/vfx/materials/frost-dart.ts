import type { VfxSprite } from '../../../types/vfx';
import { qiLance } from './qi-lance';
import frostDartAsset from '../../../assets/vfx/choreography/cloud/frost-dart.png';

export const frostDart: VfxSprite = {
  name: 'frost-dart',
  kind: 'projectile',
  image: frostDartAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 32,
    y: 111,
    width: 248,
    height: 97,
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
  trail: qiLance,
};
