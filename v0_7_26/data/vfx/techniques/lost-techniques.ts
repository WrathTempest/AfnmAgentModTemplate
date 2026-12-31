import { sunAudio } from '../../audio/combat/sun';
import { lostTechniquesGroundChainVfx } from '../actions/lost-techniques-ground-chain';
import { lostTechniquesSprayVfx } from '../actions/lost-techniques-spray';
import { lostTechniquesFieldVfx } from '../actions/lost-techniques-field';
import type { TechniqueVfx } from '../../../types/vfx';

import { lostTechniquesSupportSprite } from '../sprites/lost-techniques-support';

export const lostTechniquesVfx: TechniqueVfx = {
  audio: sunAudio,
  mappings: [{ type: 'none', noneType: 'Lost Techniques' }],
  name: 'lost-techniques',
  attack: [lostTechniquesGroundChainVfx, lostTechniquesSprayVfx, lostTechniquesFieldVfx],
  support: [
    {
      name: 'Lost Techniques restoration',
      delivery: 'support',
      impact: lostTechniquesSupportSprite,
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
    name: 'lost-techniques',
    layers: [
      {
        sprite: lostTechniquesSupportSprite,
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
