import type { VfxIdentity } from '../../../types/vfx';
import { illusionControllerSprite } from '../sprites/illusion-controller';
export const illusionIdentity: VfxIdentity = {
  name: 'illusion',
  layers: [
    {
      sprite: illusionControllerSprite,
      layer: 'back',
      x: 0,
      y: -42,
      width: 90,
      height: 94,
      alpha: 0.65,
      sway: 0.035,
      drift: 0,
    },
  ],
};
