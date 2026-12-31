import type { VfxSprite } from '../../../types/vfx';
import { qiLance } from './qi-lance';
import galeBladeAsset from '../../../assets/vfx/choreography/cloud/gale-blade.png';

export const galeBlade: VfxSprite = {
  name: 'gale-blade',
  kind: 'projectile',
  image: galeBladeAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  content: { x: 32, y: 260, width: 484, height: 200 },
  pivot: { x: 285, y: 360 },
  framesPerSecond: 12,
  clock: 'real',
  movement: {
    acceleration: 0.2,
    power: 1,
    spread: 56,
    flutter: 3,
    flutterSpeed: 9,
    size: 46,
    sizePerStrength: 10,
    countMultiplier: 1,
    trailWidth: 1.1,
    fragmentCount: 2,
  },
  trail: qiLance,
};
