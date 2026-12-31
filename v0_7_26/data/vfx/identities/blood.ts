import type { VfxIdentity } from '../../../types/vfx';
import { bloodStrikerSprite } from '../sprites/blood-striker';
export const bloodIdentity: VfxIdentity = {
  name: 'blood',
  layers: [
    {
      sprite: bloodStrikerSprite,
      layer: 'front',
      x: -24,
      y: -40,
      width: 14,
      height: 45,
      alpha: 0.85,
      sway: 0.035,
      drift: 0,
    },
  ],
  outline: {
    colour: '#ff3851',
    thickness: 1.2,
    alpha: 0.65,
  },
  body: {
    sprite: bloodStrikerSprite,
    alpha: 0.85,
    blend: 'screen',
  },
};
