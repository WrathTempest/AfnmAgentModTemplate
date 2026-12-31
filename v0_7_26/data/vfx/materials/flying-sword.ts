import type { VfxSprite } from '../../../types/vfx';
import { steelTrail } from './steel-trail';
import formationBladeAsset from '../../../assets/item/combatConsumable/formationBlade.png';

export const flyingSword: VfxSprite = {
  name: 'flying-sword',
  kind: 'projectile',
  image: formationBladeAsset,
  columns: 1,
  rows: 1,
  frames: 1,
  orientation: -2.356194490192345,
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
