import type { VfxSprite } from '../../../types/vfx';
import { steelTrail } from './steel-trail';
import swordFlightAsset from '../../../assets/vfx/choreography/weapon/sword-flight.png';

export const swordFlight: VfxSprite = {
  name: 'sword-flight',
  kind: 'projectile',
  image: swordFlightAsset,
  columns: 6,
  rows: 1,
  frames: 6,
  content: {
    x: 45,
    y: 136,
    width: 226,
    height: 42,
  },
  pivot: {
    x: 160,
    y: 160,
  },
  framesPerSecond: 11,
  clock: 'battle',
  movement: {
    acceleration: 0,
    power: 1.2,
    spread: 80,
    flutter: 0,
    flutterSpeed: 8,
    size: 44,
    sizePerStrength: 12,
    countMultiplier: 1,
    trailWidth: 4.5,
    fragmentSize: 0.23,
    fragmentUseTrail: true,
    fragmentHeight: 1.5,
  },
  trail: steelTrail,
};
