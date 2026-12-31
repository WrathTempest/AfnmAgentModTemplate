import { moonAudio } from '../../audio/combat/moon';
import { sorrowArcVolleyVfx } from '../actions/sorrow-arc-volley';
import { sorrowSweepVfx } from '../actions/sorrow-sweep';
import { sorrowFieldVfx } from '../actions/sorrow-field';
import type { TechniqueVfx } from '../../../types/vfx';

import { sorrowSupportSprite } from '../sprites/sorrow-support';

export const sorrowVfx: TechniqueVfx = {
  audio: moonAudio,
  mappings: [{ type: 'none', noneType: 'Sorrow' }],
  name: 'sorrow',
  attack: [sorrowArcVolleyVfx, sorrowSweepVfx, sorrowFieldVfx],
  support: [
    {
      name: 'Sorrow restoration',
      delivery: 'support',
      impact: sorrowSupportSprite,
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
    name: 'sorrow',
    layers: [
      {
        sprite: sorrowSupportSprite,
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
