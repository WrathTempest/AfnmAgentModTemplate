import { blossomAudio } from '../../audio/combat/blossom';
import { razorVfx } from './razor';
import type { TechniqueVfx } from '../../../types/vfx';

import { toxicSupportSprite } from '../sprites/toxic-support';

export const toxicVfx: TechniqueVfx = {
  audio: blossomAudio,
  mappings: [{ type: 'blossom', resources: ['Toxic Blossom'] }],
  name: 'toxic',
  attack: razorVfx.attack,
  support: [
    {
      name: 'Toxic Blossom restoration',
      delivery: 'support',
      impact: toxicSupportSprite,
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
    name: 'toxic',
    layers: [
      {
        sprite: toxicSupportSprite,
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
