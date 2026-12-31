import type { VfxIdentity } from '../../../types/vfx';
import { cloudGaleSprite } from '../sprites/cloud-gale';
export const galeIdentity: VfxIdentity = {
  name: 'gale',
  layers: [
    {
      sprite: cloudGaleSprite,
      layer: 'front',
      x: 0,
      y: -103,
      width: 78,
      height: 70,
      scale: 0.18,
      alpha: 0.9,
      loop: true,
      frameDurations: [1.2, 1.2, 1.2, 1.2, 1.2, 1.2, 1.2, 1.2],
      blendDuration: 0.6,
    },
  ],
};
