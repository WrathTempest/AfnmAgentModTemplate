import { blossomAudio } from '../../audio/combat/blossom';
import { ironGroundChainVfx } from '../actions/iron-ground-chain';
import { ironOrbitDiveVfx } from '../actions/iron-orbit-dive';
import { ironContactVfx } from '../actions/iron-contact';
import type { TechniqueVfx } from '../../../types/vfx';

import { ironSupportSprite } from '../sprites/iron-support';

export const ironVfx: TechniqueVfx = {
  audio: blossomAudio,
  mappings: [{ type: 'blossom', resources: ['Iron Blossom'] }],
  name: 'iron',
  attack: [ironGroundChainVfx, ironOrbitDiveVfx, ironContactVfx],
  support: [
    {
      name: 'Iron Blossom restoration',
      delivery: 'support',
      impact: ironSupportSprite,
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
    name: 'iron',
    layers: [
      {
        sprite: ironSupportSprite,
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
