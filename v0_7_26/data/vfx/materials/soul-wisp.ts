import type { VfxSprite } from '../../../types/vfx';
import { soulConduit } from './soul-conduit';
import soulWispAsset from '../../../assets/vfx/choreography/neutral/soul-wisp.png';

export const soulWisp: VfxSprite = {
  name: 'soul-wisp',
  kind: 'projectile',
  image: soulWispAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 45,
    y: 89,
    width: 236,
    height: 145,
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
  trail: soulConduit,
};
