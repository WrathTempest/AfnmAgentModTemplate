import type { VfxIdentity } from '../../../types/vfx';
import { sunDiscSprite } from '../sprites/sun-disc';
export const sunIdentity: VfxIdentity = {
  name: 'sun',
  layers: [
    {
      sprite: sunDiscSprite,
      layer: 'back',
      x: -18,
      y: -73,
      width: 36,
      height: 36,
      alpha: 0.65,
      rotationSpeed: 0.06,
      drift: 1,
    },
  ],
  outline: {
    colour: '#fff0cf',
    thickness: 1.1,
    alpha: 0.65,
  },
};
