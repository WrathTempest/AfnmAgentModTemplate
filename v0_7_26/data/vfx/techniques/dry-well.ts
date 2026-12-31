import { waterAudio } from '../../audio/combat/water';
import { dryWellArcVolleyVfx } from '../actions/dry-well-arc-volley';
import { dryWellGroundChainVfx } from '../actions/dry-well-ground-chain';
import { dryWellConvergeVfx } from '../actions/dry-well-converge';
import type { TechniqueVfx } from '../../../types/vfx';

import { dryWellSupportSprite } from '../sprites/dry-well-support';

export const dryWellVfx: TechniqueVfx = {
  audio: waterAudio,
  mappings: [{ type: 'none', noneType: 'Dry Well' }],
  name: 'dry-well',
  attack: [dryWellArcVolleyVfx, dryWellGroundChainVfx, dryWellConvergeVfx],
  support: [
    {
      name: 'Dry Well restoration',
      delivery: 'support',
      impact: dryWellSupportSprite,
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
    name: 'dry-well',
    layers: [
      {
        sprite: dryWellSupportSprite,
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
