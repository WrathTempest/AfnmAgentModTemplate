import type { VfxIdentity } from '../../../types/vfx';
import { fistStrikerSprite } from '../sprites/fist-striker';
export const fistIdentity: VfxIdentity = {
  name: 'fist',
  layers: [
    {
      sprite: fistStrikerSprite,
      layer: 'back',
      x: 0,
      y: -32,
      width: 80,
      height: 62,
      alpha: 0.72,
      sway: 0.035,
      drift: 0,
    },
  ],
  outline: {
    colour: '#ffd479',
    thickness: 1.15,
    alpha: 0.7,
  },
};
