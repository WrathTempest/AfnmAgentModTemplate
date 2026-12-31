import { blossomAudio } from '../../audio/combat/blossom';
import { witheringFieldVfx } from '../actions/withering-field';
import { witheringBindingVfx } from '../actions/withering-binding';
import { witheringGroundChainVfx } from '../actions/withering-ground-chain';
import type { TechniqueVfx } from '../../../types/vfx';

import { witheringSupportSprite } from '../sprites/withering-support';

export const witheringVfx: TechniqueVfx = {
  audio: blossomAudio,
  mappings: [{ type: 'blossom', resources: ['Withering Blossom'] }],
  name: 'withering',
  attack: [witheringFieldVfx, witheringBindingVfx, witheringGroundChainVfx],
  support: [
    {
      name: 'Withering Blossom restoration',
      delivery: 'support',
      impact: witheringSupportSprite,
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
    name: 'withering',
    layers: [
      {
        sprite: witheringSupportSprite,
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
