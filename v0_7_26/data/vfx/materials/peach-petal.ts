import type { VfxSprite } from '../../../types/vfx';
import peachPetalAsset from '../../../assets/vfx/choreography/blossom/peach-petal.png';

export const peachPetal: VfxSprite = {
  name: 'peach-petal',
  kind: 'projectile',
  image: peachPetalAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 54,
    y: 100,
    width: 214,
    height: 119,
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
    spread: 44,
    flutter: 6,
    flutterSpeed: 11,
    size: 14,
    sizePerStrength: 7,
    countMultiplier: 2,
    minimumCount: 10,
    spin: 2,
    spinVariance: 3,
    indexRotation: 1.7,
    tumble: 8,
    fragmentSize: 0.75,
    fragmentGravity: 210,
    fragmentCount: 8,
  },
};
