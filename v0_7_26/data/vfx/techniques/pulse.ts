import { bloodAudio } from '../../audio/combat/blood';
import { pulseDrainVfx } from '../actions/pulse-drain';
import { pulseBeamVfx } from '../actions/pulse-beam';
import { pulseSweepVfx } from '../actions/pulse-sweep';
import type { TechniqueVfx } from '../../../types/vfx';

import { pulseSupportSprite } from '../sprites/pulse-support';

export const pulseVfx: TechniqueVfx = {
  audio: bloodAudio,
  mappings: [{ type: 'none', noneType: 'Pulse' }],
  name: 'pulse',
  attack: [pulseDrainVfx, pulseBeamVfx, pulseSweepVfx],
  support: [
    {
      name: 'Pulse restoration',
      delivery: 'support',
      impact: pulseSupportSprite,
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
    name: 'pulse',
    layers: [
      {
        sprite: pulseSupportSprite,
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
