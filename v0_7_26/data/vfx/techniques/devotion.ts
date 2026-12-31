import { enlightenmentAudio } from '../../audio/combat/enlightenment';
import { devotionDrainVfx } from '../actions/devotion-drain';
import { devotionConvergeVfx } from '../actions/devotion-converge';
import { devotionFieldVfx } from '../actions/devotion-field';
import type { TechniqueVfx } from '../../../types/vfx';

import { devotionSupportSprite } from '../sprites/devotion-support';

export const devotionVfx: TechniqueVfx = {
  audio: enlightenmentAudio,
  mappings: [{ type: 'none', noneType: 'Devotion' }],
  name: 'devotion',
  attack: [devotionDrainVfx, devotionConvergeVfx, devotionFieldVfx],
  support: [
    {
      name: 'Devotion restoration',
      delivery: 'support',
      impact: devotionSupportSprite,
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
    name: 'devotion',
    layers: [
      {
        sprite: devotionSupportSprite,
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
