import { blossomAudio } from '../../audio/combat/blossom';
import { growthGroundChainVfx } from '../actions/growth-ground-chain';
import { growthFieldVfx } from '../actions/growth-field';
import { growthBindingVfx } from '../actions/growth-binding';
import type { TechniqueVfx } from '../../../types/vfx';

import { growthSupportSprite } from '../sprites/growth-support';

export const growthVfx: TechniqueVfx = {
  audio: blossomAudio,
  mappings: [{ type: 'none', noneType: 'Growth' }],
  name: 'growth',
  attack: [growthGroundChainVfx, growthFieldVfx, growthBindingVfx],
  support: [
    {
      name: 'Growth restoration',
      delivery: 'support',
      impact: growthSupportSprite,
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
    name: 'growth',
    layers: [
      {
        sprite: growthSupportSprite,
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
