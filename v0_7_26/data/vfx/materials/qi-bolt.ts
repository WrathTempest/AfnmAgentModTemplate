import type { VfxSprite } from '../../../types/vfx';
import { qiLance } from './qi-lance';
import qiBoltAsset from '../../../assets/vfx/choreography/neutral/qi-bolt.png';

export const qiBolt: VfxSprite = {
  name: 'qi-bolt',
  kind: 'projectile',
  image: qiBoltAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  content: { x: 24, y: 245, width: 500, height: 208 },
  pivot: { x: 285, y: 360 },
  framesPerSecond: 12,
  clock: 'real',
  movement: {
    acceleration: 0.2,
    power: 1,
    spread: 30,
    flutter: 0,
    flutterSpeed: 8,
    size: 38,
    sizePerStrength: 12,
    countMultiplier: 1,
    trailWidth: 1.2,
    fragmentCount: 2,
  },
  trail: qiLance,
};
