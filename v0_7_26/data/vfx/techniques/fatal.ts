import { blossomAudio } from '../../audio/combat/blossom';
import { fatalBindingVfx } from '../actions/fatal-binding';
import { fatalConvergeVfx } from '../actions/fatal-converge';
import { fatalFieldVfx } from '../actions/fatal-field';
import type { TechniqueVfx } from '../../../types/vfx';

import { fatalSupportSprite } from '../sprites/fatal-support';

export const fatalVfx: TechniqueVfx = {
  audio: blossomAudio,
  mappings: [{ type: 'blossom', resources: ['Fatal Flora'] }],
  name: 'fatal',
  attack: [fatalBindingVfx, fatalConvergeVfx, fatalFieldVfx],
  support: [
    {
      name: 'Fatal Flora restoration',
      delivery: 'support',
      impact: fatalSupportSprite,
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
    name: 'fatal',
    layers: [
      {
        sprite: fatalSupportSprite,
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
