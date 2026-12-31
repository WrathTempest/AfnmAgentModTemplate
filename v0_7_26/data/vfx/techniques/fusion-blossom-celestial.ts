import { blossomAudio } from '../../audio/combat/blossom';
import { sunAudio } from '../../audio/combat/sun';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionBlossomCelestialBeamVfx } from '../actions/fusion-blossom-celestial-beam';
import { fusionBlossomCelestialRainVfx } from '../actions/fusion-blossom-celestial-rain';
import { fusionBlossomCelestialBindingVfx } from '../actions/fusion-blossom-celestial-binding';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionBlossomCelestialSupportSprite } from '../sprites/fusion-blossom-celestial-support';

export const fusionBlossomCelestialVfx: TechniqueVfx = {
  audio: blendCombatAudio(blossomAudio, sunAudio),
  mappings: [
    { type: ['blossom', 'celestial'] },
    { type: ['blossom', 'celestial'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-blossom-celestial',
  attack: [
    fusionBlossomCelestialBeamVfx,
    fusionBlossomCelestialRainVfx,
    fusionBlossomCelestialBindingVfx,
  ],
  support: [
    {
      name: 'blossom-celestial restoration',
      delivery: 'support',
      impact: fusionBlossomCelestialSupportSprite,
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
    name: 'fusion-blossom-celestial',
    layers: [
      {
        sprite: fusionBlossomCelestialSupportSprite,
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
