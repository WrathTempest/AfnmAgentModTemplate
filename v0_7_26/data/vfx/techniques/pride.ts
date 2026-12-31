import { fistAudio } from '../../audio/combat/fist';
import { prideGroundChainVfx } from '../actions/pride-ground-chain';
import { prideContactVfx } from '../actions/pride-contact';
import { prideFieldVfx } from '../actions/pride-field';
import type { TechniqueVfx } from '../../../types/vfx';

import { prideSupportSprite } from '../sprites/pride-support';

export const prideVfx: TechniqueVfx = {
  audio: fistAudio,
  mappings: [{ type: 'none', noneType: 'Pride' }],
  name: 'pride',
  attack: [prideGroundChainVfx, prideContactVfx, prideFieldVfx],
  support: [
    {
      name: 'Pride restoration',
      delivery: 'support',
      impact: prideSupportSprite,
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
    name: 'pride',
    layers: [
      {
        sprite: prideSupportSprite,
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
