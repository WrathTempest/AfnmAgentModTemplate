import { blossomAudio } from '../../audio/combat/blossom';
import { razorSprayVfx } from '../actions/razor-spray';
import { ivoryPetal } from '../materials/ivory-petal';
import type { TechniqueVfx } from '../../../types/vfx';

import { razorSupportSprite } from '../sprites/razor-support';

export const razorVfx: TechniqueVfx = {
  audio: blossomAudio,
  mappings: [{ type: 'blossom', resources: ['Razor Blossom'] }],
  name: 'razor',
  attack: [
    {
      ...razorSprayVfx,
      name: 'Razor Blossom shot',
      delivery: 'arc-volley',
      count: 1,
    },
  ],
  support: [
    {
      name: 'Razor Blossom restoration',
      delivery: 'support',
      impact: razorSupportSprite,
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
    particles: {
      sprites: [ivoryPetal],
      count: 8,
      width: 35,
      height: 80,
      speed: 0.3,
      size: 10,
      alpha: 0.85,
    },
    name: 'razor',
    layers: [
      {
        sprite: razorSupportSprite,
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
