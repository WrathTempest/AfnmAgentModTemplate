import type { VfxSprite } from '../../../types/vfx';
import blossomIvoryPetalAsset from '../../../assets/vfx/battle/blossom/materials/blossom-ivory-petal.png';

export const ivoryPetal: VfxSprite = {
  name: 'ivory-petal',
  kind: 'projectile',
  image: blossomIvoryPetalAsset,
  columns: 1,
  rows: 1,
  frames: 1,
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
