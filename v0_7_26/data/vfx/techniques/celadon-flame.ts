import { fireAudio } from '../../audio/combat/fire';
import { celadonFlameBeamVfx } from '../actions/celadon-flame-beam';
import { celadonFlameSprayVfx } from '../actions/celadon-flame-spray';
import { celadonFlameDrainVfx } from '../actions/celadon-flame-drain';
import { celadonFlameFieldVfx } from '../actions/celadon-flame-field';
import type { TechniqueVfx } from '../../../types/vfx';

import { celadonFlameSupportSprite } from '../sprites/celadon-flame-support';

export const celadonFlameVfx: TechniqueVfx = {
  audio: fireAudio,
  mappings: [{ type: 'none', noneType: 'Celadon Flame' }],
  name: 'celadon-flame',
  attack: [celadonFlameBeamVfx, celadonFlameSprayVfx, celadonFlameDrainVfx, celadonFlameFieldVfx],
  support: [
    {
      name: 'Celadon Flame restoration',
      delivery: 'support',
      impact: celadonFlameSupportSprite,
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
    name: 'celadon-flame',
    layers: [
      {
        sprite: celadonFlameSupportSprite,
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
