import type { VfxIdentity } from '../../../types/vfx';
import { lightningOrbSprite } from '../sprites/lightning-orb';

export const lightningOrbIdentity: VfxIdentity = {
  name: 'lightning-orb',
  lighting: { colour: '#78caff' },
  layers: [
    {
      sprite: lightningOrbSprite,
      blend: 'screen',
      layer: 'front',
      x: 0,
      y: -50,
      width: 124,
      height: 124,
      alpha: 0.95,
      loop: true,
      frameDurations: [0.11, 0.1, 0.08, 0.08, 0.1, 0.11, 0.09, 0.1],
      blendDuration: 0.035,
      drift: 2,
      speed: 2,
      sway: 0.025,
    },
  ],
};
