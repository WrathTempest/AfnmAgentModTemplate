import type { VfxIdentity } from '../../../types/vfx';
import { bloodIdentity } from './blood';
import { battleCrimsonBurdenSprite } from '../sprites/battle-crimson-burden';

export const battleCrimsonBurdenIdentity: VfxIdentity = {
  name: 'crimson-burden',
  outline: bloodIdentity.outline,
  body: {
    sprite: battleCrimsonBurdenSprite,
    alpha: 0.5,
    blend: 'screen',
  },
  layers: [
    {
      sprite: battleCrimsonBurdenSprite,
      layer: 'front',
      x: 0,
      y: -44,
      width: 43,
      height: 40,
      alpha: 0.75,
      sway: 0.025,
      drift: 0,
    },
  ],
};
