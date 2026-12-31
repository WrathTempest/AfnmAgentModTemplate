import { blossomAudio } from '../../audio/combat/blossom';
import { radiantBeamVfx } from '../actions/radiant-beam';
import { radiantRainVfx } from '../actions/radiant-rain';
import { radiantConvergeVfx } from '../actions/radiant-converge';
import { ivoryPetal } from '../materials/ivory-petal';
import type { TechniqueVfx } from '../../../types/vfx';

import { radiantSupportSprite } from '../sprites/radiant-support';

export const radiantVfx: TechniqueVfx = {
  audio: blossomAudio,
  mappings: [{ type: 'blossom', resources: ['Radiant Blossom'] }],
  name: 'radiant',
  attack: [radiantBeamVfx, radiantRainVfx, radiantConvergeVfx],
  support: [
    {
      name: 'Radiant Blossom restoration',
      delivery: 'support',
      impact: radiantSupportSprite,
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
    particles: {
      sprites: [ivoryPetal],
      count: 8,
      width: 35,
      height: 80,
      speed: 0.3,
      size: 10,
      alpha: 0.85,
    },
    name: 'radiant',
    layers: [
      {
        sprite: radiantSupportSprite,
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
