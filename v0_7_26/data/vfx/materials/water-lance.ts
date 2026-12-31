import type { VfxSprite } from '../../../types/vfx';
import { qiLance } from './qi-lance';
import waterLanceAsset from '../../../assets/vfx/choreography/cloud/water-lance.png';

export const waterLance: VfxSprite = {
  name: 'water-lance',
  kind: 'projectile',
  image: waterLanceAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 61,
    y: 113,
    width: 214,
    height: 85,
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
    spread: 60,
    flutter: 0,
    flutterSpeed: 8,
    size: 36,
    sizePerStrength: 16,
    countMultiplier: 1,
  },
  trail: qiLance,
};
