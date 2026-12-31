import { bloodAudio } from '../../audio/combat/blood';
import { scarSweepVfx } from '../actions/scar-sweep';
import { scarDrainVfx } from '../actions/scar-drain';
import { scarBindingVfx } from '../actions/scar-binding';
import type { TechniqueVfx } from '../../../types/vfx';

import { scarSupportSprite } from '../sprites/scar-support';

export const scarVfx: TechniqueVfx = {
  audio: bloodAudio,
  mappings: [{ type: 'none', noneType: 'Scar' }],
  name: 'scar',
  attack: [scarSweepVfx, scarDrainVfx, scarBindingVfx],
  support: [
    {
      name: 'Scar restoration',
      delivery: 'support',
      impact: scarSupportSprite,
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
    name: 'scar',
    layers: [
      {
        sprite: scarSupportSprite,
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
