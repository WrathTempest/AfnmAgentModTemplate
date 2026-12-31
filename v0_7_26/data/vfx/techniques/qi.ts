import { neutralAudio } from '../../audio/combat/neutral';
import { qiBeamVfx } from '../actions/qi-beam';
import { qiSweepVfx } from '../actions/qi-sweep';
import { qiContactVfx } from '../actions/qi-contact';
import type { TechniqueVfx } from '../../../types/vfx';

import { qiSupportSprite } from '../sprites/qi-support';

export const qiVfx: TechniqueVfx = {
  audio: neutralAudio,
  mappings: [{ type: 'none', noneType: 'Qi' }],
  name: 'qi',
  attack: [qiBeamVfx, qiSweepVfx, qiContactVfx],
  support: [
    {
      name: 'Qi restoration',
      delivery: 'support',
      impact: qiSupportSprite,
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
    name: 'qi',
    layers: [
      {
        sprite: qiSupportSprite,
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
