import { weaponAudio } from '../../audio/combat/weapon';
import { immortalFangArcVolleyVfx } from '../actions/immortal-fang-arc-volley';
import { immortalFangOrbitDiveVfx } from '../actions/immortal-fang-orbit-dive';
import { immortalFangSprayVfx } from '../actions/immortal-fang-spray';
import type { TechniqueVfx } from '../../../types/vfx';

import { immortalFangSupportSprite } from '../sprites/immortal-fang-support';

export const immortalFangVfx: TechniqueVfx = {
  audio: weaponAudio,
  mappings: [{ type: 'none', noneType: 'Immortal Fang' }],
  name: 'immortal-fang',
  attack: [immortalFangArcVolleyVfx, immortalFangOrbitDiveVfx, immortalFangSprayVfx],
  support: [
    {
      name: 'Immortal Fang restoration',
      delivery: 'support',
      impact: immortalFangSupportSprite,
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
    name: 'immortal-fang',
    layers: [
      {
        sprite: immortalFangSupportSprite,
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
