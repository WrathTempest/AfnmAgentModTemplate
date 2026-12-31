import type { VfxIdentity } from '../../../types/vfx';
import { cloudControllerSprite } from '../sprites/cloud-controller';
import { cloudFrostSprite } from '../sprites/cloud-frost';
export const frostIdentity: VfxIdentity = {
  name: 'frost',
  layers: [
    {
      sprite: cloudControllerSprite,
      layer: 'back',
      x: 0,
      y: -16,
      width: 58,
      height: 46,
      alpha: 0.62,
      sway: 0.035,
      drift: 0,
    },
    {
      sprite: cloudFrostSprite,
      layer: 'front',
      x: 0,
      y: -103,
      width: 78,
      height: 70,
      scale: 0.14,
      alpha: 0.8,
      loop: true,
      frameDurations: [1.25, 1.25, 1.25, 1.25, 1.25, 1.25, 1.25, 1.25],
      blendDuration: 0.5,
    },
  ],
};
