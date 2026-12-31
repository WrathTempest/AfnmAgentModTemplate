import type { VfxIdentity } from '../../../types/vfx';
import { blossomHealerSprite } from '../sprites/blossom-healer';
import { ivoryPetal } from '../materials/ivory-petal';
export const blossomIdentity: VfxIdentity = {
  name: 'blossom',
  layers: [
    {
      sprite: blossomHealerSprite,
      layer: 'back',
      x: -25,
      y: -60,
      width: 26,
      height: 28,
      alpha: 0.9,
      sway: 0.035,
      drift: 0,
    },
  ],
  particles: {
    sprites: [ivoryPetal],
    count: 8,
    width: 35,
    height: 80,
    speed: 0.3,
    size: 10,
    alpha: 0.9,
  },
};
