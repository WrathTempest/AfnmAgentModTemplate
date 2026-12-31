import type { VfxIdentity } from '../../../types/vfx';
import { moonDiscSprite } from '../sprites/moon-disc';
export const moonIdentity: VfxIdentity = {
  name: 'moon',
  layers: [
    {
      sprite: moonDiscSprite,
      layer: 'back',
      x: 18,
      y: -73,
      width: 34,
      height: 34,
      alpha: 0.65,
      sway: 0.015,
      drift: 1,
    },
  ],
  outline: {
    colour: '#ffffff',
    thickness: 1,
    alpha: 0.6,
  },
};
