import { waterAudio } from '../../audio/combat/water';
import { monsoonRainVfx } from '../actions/monsoon-rain';
import { monsoonGroundChainVfx } from '../actions/monsoon-ground-chain';
import { monsoonArcVolleyVfx } from '../actions/monsoon-arc-volley';
import type { TechniqueVfx } from '../../../types/vfx';

import { monsoonSupportSprite } from '../sprites/monsoon-support';

export const monsoonVfx: TechniqueVfx = {
  audio: waterAudio,
  mappings: [{ type: 'cloud', resources: ['Monsoon'] }],
  name: 'monsoon',
  attack: [monsoonRainVfx, monsoonGroundChainVfx, monsoonArcVolleyVfx],
  support: [
    {
      name: 'Monsoon restoration',
      delivery: 'support',
      impact: monsoonSupportSprite,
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
    name: 'monsoon',
    layers: [
      {
        sprite: monsoonSupportSprite,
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
