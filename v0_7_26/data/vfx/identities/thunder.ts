import type { VfxIdentity } from '../../../types/vfx';
import { cloudStormSprite } from '../sprites/cloud-storm';
export const thunderIdentity: VfxIdentity = {
  name: 'thunder',
  layers: [
    {
      sprite: cloudStormSprite,
      layer: 'front',
      x: 0,
      y: -103,
      width: 78,
      height: 70,
      scale: 0.18,
      alpha: 0.8,
      loop: true,
      frameDurations: [0.6, 1.2, 0.115, 0.115, 0.115, 0.115, 0.29, 1.25],
      blendDuration: 0.32,
    },
  ],
};
