import { moonAudio } from '../../audio/combat/moon';
import { shadowGroundChainVfx } from '../actions/shadow-ground-chain';
import { shadowFieldVfx } from '../actions/shadow-field';
import { shadowBindingVfx } from '../actions/shadow-binding';
import type { TechniqueVfx } from '../../../types/vfx';

import { shadowSupportSprite } from '../sprites/shadow-support';

export const shadowVfx: TechniqueVfx = {
  audio: moonAudio,
  mappings: [{ type: 'none', noneType: 'Shadow' }],
  name: 'shadow',
  attack: [shadowGroundChainVfx, shadowFieldVfx, shadowBindingVfx],
  support: [
    {
      name: 'Shadow restoration',
      delivery: 'support',
      impact: shadowSupportSprite,
      charge: 0,
      travel: 0,
      hold: 0,
      duration: 1.35,
      width: 0,
      count: 1,
      size: { base: 42, perStrength: 18 },
    },
  ],
  identity: {
    name: 'shadow',
    layers: [
      {
        sprite: shadowSupportSprite,
        layer: 'back',
        x: 0,
        y: -42,
        width: 82,
        height: 94,
        alpha: 0.68,
        sway: 0.025,
        drift: 2,
        frame: 3,
      },
    ],
  },
};
