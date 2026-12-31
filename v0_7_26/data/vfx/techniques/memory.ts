import { enlightenmentAudio } from '../../audio/combat/enlightenment';
import { memoryConvergeVfx } from '../actions/memory-converge';
import { memoryOrbitDiveVfx } from '../actions/memory-orbit-dive';
import { memoryFieldVfx } from '../actions/memory-field';
import type { TechniqueVfx } from '../../../types/vfx';

import { memorySupportSprite } from '../sprites/memory-support';

export const memoryVfx: TechniqueVfx = {
  audio: enlightenmentAudio,
  mappings: [{ type: 'none', noneType: 'Memory' }],
  name: 'memory',
  attack: [memoryConvergeVfx, memoryOrbitDiveVfx, memoryFieldVfx],
  support: [
    {
      name: 'Memory restoration',
      delivery: 'support',
      impact: memorySupportSprite,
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
    name: 'memory',
    layers: [
      {
        sprite: memorySupportSprite,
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
