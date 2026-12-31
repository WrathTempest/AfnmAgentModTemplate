import { moonAudio } from '../../audio/combat/moon';
import { soulBeamVfx } from '../actions/soul-beam';
import { soulArcVolleyVfx } from '../actions/soul-arc-volley';
import { soulDrainVfx } from '../actions/soul-drain';
import type { TechniqueVfx } from '../../../types/vfx';

import { soulSupportSprite } from '../sprites/soul-support';

export const soulVfx: TechniqueVfx = {
  audio: moonAudio,
  mappings: [{ type: 'none', noneType: 'Soul' }],
  name: 'soul',
  attack: [soulBeamVfx, soulArcVolleyVfx, soulDrainVfx],
  support: [
    {
      name: 'Soul restoration',
      delivery: 'support',
      impact: soulSupportSprite,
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
    name: 'soul',
    layers: [
      {
        sprite: soulSupportSprite,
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
