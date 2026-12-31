import type { VfxIdentity } from '../../../types/vfx';
import { enlightenmentEnhancerSprite } from '../sprites/enlightenment-enhancer';
export const enlightenmentIdentity: VfxIdentity = {
  name: 'enlightenment',
  layers: [
    {
      sprite: enlightenmentEnhancerSprite,
      layer: 'back',
      x: -25,
      y: -51,
      width: 18,
      height: 68,
      alpha: 0.86,
      sway: 0.035,
      drift: 1.5,
    },
    {
      sprite: enlightenmentEnhancerSprite,
      layer: 'back',
      x: 25,
      y: -46,
      width: 16,
      height: 62,
      alpha: 0.82,
      sway: 0.035,
      drift: 1.5,
    },
  ],
};
