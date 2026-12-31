import { fistAudio } from '../../audio/combat/fist';
import { elationSweepVfx } from '../actions/elation-sweep';
import { elationGroundChainVfx } from '../actions/elation-ground-chain';
import { elationContactVfx } from '../actions/elation-contact';
import type { TechniqueVfx } from '../../../types/vfx';

import { elationSupportSprite } from '../sprites/elation-support';

export const elationVfx: TechniqueVfx = {
  audio: fistAudio,
  mappings: [{ type: 'none', noneType: 'Elation' }],
  name: 'elation',
  attack: [elationSweepVfx, elationGroundChainVfx, elationContactVfx],
  support: [
    {
      name: 'Elation restoration',
      delivery: 'support',
      impact: elationSupportSprite,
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
    name: 'elation',
    layers: [
      {
        sprite: elationSupportSprite,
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
