import { fistAudio } from '../../audio/combat/fist';
import { marrowGroundChainVfx } from '../actions/marrow-ground-chain';
import { marrowFieldVfx } from '../actions/marrow-field';
import { marrowContactVfx } from '../actions/marrow-contact';
import type { TechniqueVfx } from '../../../types/vfx';

import { marrowSupportSprite } from '../sprites/marrow-support';

export const marrowVfx: TechniqueVfx = {
  audio: fistAudio,
  mappings: [{ type: 'none', noneType: 'Marrow' }],
  name: 'marrow',
  attack: [marrowGroundChainVfx, marrowFieldVfx, marrowContactVfx],
  support: [
    {
      name: 'Marrow restoration',
      delivery: 'support',
      impact: marrowSupportSprite,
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
    name: 'marrow',
    layers: [
      {
        sprite: marrowSupportSprite,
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
