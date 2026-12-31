import { enlightenmentAudio } from '../../audio/combat/enlightenment';
import { starObserversBeamVfx } from '../actions/star-observers-beam';
import { starObserversConvergeVfx } from '../actions/star-observers-converge';
import { starObserversRainVfx } from '../actions/star-observers-rain';
import type { TechniqueVfx } from '../../../types/vfx';

import { starObserversSupportSprite } from '../sprites/star-observers-support';

export const starObserversVfx: TechniqueVfx = {
  audio: enlightenmentAudio,
  mappings: [{ type: 'none', noneType: 'Star Observers' }],
  name: 'star-observers',
  attack: [starObserversBeamVfx, starObserversConvergeVfx, starObserversRainVfx],
  support: [
    {
      name: 'Star Observers restoration',
      delivery: 'support',
      impact: starObserversSupportSprite,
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
    name: 'star-observers',
    layers: [
      {
        sprite: starObserversSupportSprite,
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
