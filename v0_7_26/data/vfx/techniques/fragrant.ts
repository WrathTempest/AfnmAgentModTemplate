import { blossomAudio } from '../../audio/combat/blossom';
import { fragrantSprayVfx } from '../actions/fragrant-spray';
import { fragrantArcVolleyVfx } from '../actions/fragrant-arc-volley';
import { fragrantRainVfx } from '../actions/fragrant-rain';
import { ivoryPetal } from '../materials/ivory-petal';
import type { TechniqueVfx } from '../../../types/vfx';

import { fragrantSupportSprite } from '../sprites/fragrant-support';

export const fragrantVfx: TechniqueVfx = {
  audio: blossomAudio,
  mappings: [{ type: 'blossom', resources: ['Fragrant Blossom'] }],
  name: 'fragrant',
  attack: [fragrantSprayVfx, fragrantArcVolleyVfx, fragrantRainVfx],
  support: [
    {
      name: 'Fragrant Blossom restoration',
      delivery: 'support',
      impact: fragrantSupportSprite,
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
    name: 'fragrant',
    layers: [
      {
        sprite: fragrantSupportSprite,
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
