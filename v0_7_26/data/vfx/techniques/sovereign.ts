import { blossomAudio } from '../../audio/combat/blossom';
import { sovereignRainVfx } from '../actions/sovereign-rain';
import { sovereignSprayVfx } from '../actions/sovereign-spray';
import { sovereignOrbitDiveVfx } from '../actions/sovereign-orbit-dive';
import { ivoryPetal } from '../materials/ivory-petal';
import type { TechniqueVfx } from '../../../types/vfx';

import { sovereignSupportSprite } from '../sprites/sovereign-support';

export const sovereignVfx: TechniqueVfx = {
  audio: blossomAudio,
  mappings: [{ type: 'blossom', resources: ['Sovereign Blossom'] }],
  name: 'sovereign',
  attack: [sovereignRainVfx, sovereignSprayVfx, sovereignOrbitDiveVfx],
  support: [
    {
      name: 'Sovereign Blossom restoration',
      delivery: 'support',
      impact: sovereignSupportSprite,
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
    name: 'sovereign',
    layers: [
      {
        sprite: sovereignSupportSprite,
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
