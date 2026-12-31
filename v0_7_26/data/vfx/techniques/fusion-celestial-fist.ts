import { sunAudio } from '../../audio/combat/sun';
import { fistAudio } from '../../audio/combat/fist';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionCelestialFistBeamVfx } from '../actions/fusion-celestial-fist-beam';
import { fusionCelestialFistSweepVfx } from '../actions/fusion-celestial-fist-sweep';
import { fusionCelestialFistGroundChainVfx } from '../actions/fusion-celestial-fist-ground-chain';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionCelestialFistSupportSprite } from '../sprites/fusion-celestial-fist-support';

export const fusionCelestialFistVfx: TechniqueVfx = {
  audio: blendCombatAudio(sunAudio, fistAudio),
  mappings: [
    { type: ['celestial', 'fist'] },
    { type: ['celestial', 'fist'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-celestial-fist',
  attack: [
    fusionCelestialFistBeamVfx,
    fusionCelestialFistSweepVfx,
    fusionCelestialFistGroundChainVfx,
  ],
  support: [
    {
      name: 'celestial-fist restoration',
      delivery: 'support',
      impact: fusionCelestialFistSupportSprite,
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
    name: 'fusion-celestial-fist',
    layers: [
      {
        sprite: fusionCelestialFistSupportSprite,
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
