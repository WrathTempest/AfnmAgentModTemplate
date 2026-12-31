import type { VfxSprite } from '../../../types/vfx';
import { qiLance } from './qi-lance';
import prismNeedleAsset from '../../../assets/vfx/choreography/illusion/prism-needle.png';

export const prismNeedle: VfxSprite = {
  name: 'prism-needle',
  kind: 'projectile',
  image: prismNeedleAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 50,
    y: 117,
    width: 230,
    height: 93,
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
