import type { VfxSprite } from '../../../types/vfx';
import nativeThornNeedleAsset from '../../../assets/vfx/battle/native/materials/native-thorn-needle.png';

export const thornNeedle: VfxSprite = {
  name: 'thorn-needle',
  kind: 'projectile',
  image: nativeThornNeedleAsset,
  columns: 1,
  rows: 1,
  frames: 1,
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
};
