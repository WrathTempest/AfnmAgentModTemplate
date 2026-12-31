import { galeAudio } from '../../audio/combat/gale';
import { mistSweepVfx } from '../actions/mist-sweep';
import { mistFieldVfx } from '../actions/mist-field';
import { mistBindingVfx } from '../actions/mist-binding';
import type { TechniqueVfx } from '../../../types/vfx';

import { mistSupportSprite } from '../sprites/mist-support';

export const mistVfx: TechniqueVfx = {
  audio: galeAudio,
  mappings: [{ type: 'cloud', resources: ['Mist'] }],
  name: 'mist',
  attack: [mistSweepVfx, mistFieldVfx, mistBindingVfx],
  support: [
    {
      name: 'Mist restoration',
      delivery: 'support',
      impact: mistSupportSprite,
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
    name: 'mist',
    layers: [
      {
        sprite: mistSupportSprite,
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
