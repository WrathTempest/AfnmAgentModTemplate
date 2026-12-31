import type { VfxIdentity } from '../../../types/vfx';
import { eclipseDiscSprite } from '../sprites/eclipse-disc';
export const celestialIdentity: VfxIdentity = {
  name: 'celestial',
  layers: [
    {
      sprite: eclipseDiscSprite,
      layer: 'back',
      x: 0,
      y: -90,
      width: 66,
      height: 66,
      alpha: 1,
      rotationSpeed: 0.025,
      drift: 1,
    },
  ],
  outline: {
    colour: '#080a12',
    thickness: 1.1,
    alpha: 0.6,
  },
};
