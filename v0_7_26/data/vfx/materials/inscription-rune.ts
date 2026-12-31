import type { VfxSprite } from '../../../types/vfx';
import { jadeConduit } from './jade-conduit';
import enlightenmentAngularSealAsset from '../../../assets/vfx/battle/enlightenment/materials/enlightenment-angular-seal.png';

export const inscriptionRune: VfxSprite = {
  name: 'inscription-rune',
  kind: 'projectile',
  image: enlightenmentAngularSealAsset,
  columns: 1,
  rows: 1,
  frames: 1,
  orientation: Math.PI / 2,
  movement: {
    acceleration: 0.3,
    power: 1,
    spread: 36,
    flutter: 0,
    flutterSpeed: 0,
    size: 20,
    sizePerStrength: 4,
    countMultiplier: 1,
    trailWidth: 2.2,
    fragmentCount: 0,
  },
  trail: jadeConduit,
};
