import { galeAudio } from '../../audio/combat/gale';
import { breathBeamVfx } from '../actions/breath-beam';
import { breathSweepVfx } from '../actions/breath-sweep';
import { breathDrainVfx } from '../actions/breath-drain';
import type { TechniqueVfx } from '../../../types/vfx';

import { breathSupportSprite } from '../sprites/breath-support';

export const breathVfx: TechniqueVfx = {
  audio: galeAudio,
  mappings: [{ type: 'none', noneType: 'Breath' }],
  name: 'breath',
  attack: [breathBeamVfx, breathSweepVfx, breathDrainVfx],
  support: [
    {
      name: 'Breath restoration',
      delivery: 'support',
      impact: breathSupportSprite,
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
    name: 'breath',
    layers: [
      {
        sprite: breathSupportSprite,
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
