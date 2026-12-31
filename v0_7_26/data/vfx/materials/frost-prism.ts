import type { VfxSprite } from '../../../types/vfx';
import { frostDart } from './frost-dart';

export const frostPrism: VfxSprite = {
  ...frostDart,
  name: 'frost-prism',
  movement: {
    acceleration: 0.35,
    power: 1,
    spread: 0,
    flutter: 0,
    flutterSpeed: 0,
    size: 64,
    sizePerStrength: 16,
    countMultiplier: 1,
    fragmentCount: 5,
    fragmentSize: 0.2,
  },
};
