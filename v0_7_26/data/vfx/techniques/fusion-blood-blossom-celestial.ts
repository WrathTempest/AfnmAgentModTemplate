import { bloodAudio } from '../../audio/combat/blood';
import { blossomAudio } from '../../audio/combat/blossom';
import { sunAudio } from '../../audio/combat/sun';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionBloodBlossomCelestialBeamVfx } from '../actions/fusion-blood-blossom-celestial-beam';
import { fusionBloodBlossomCelestialBindingVfx } from '../actions/fusion-blood-blossom-celestial-binding';
import { fusionBloodBlossomCelestialRainVfx } from '../actions/fusion-blood-blossom-celestial-rain';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionBloodBlossomCelestialSupportSprite } from '../sprites/fusion-blood-blossom-celestial-support';

export const fusionBloodBlossomCelestialVfx: TechniqueVfx = {
  audio: blendCombatAudio(bloodAudio, blossomAudio, sunAudio),
  mappings: [
    { type: ['blood', 'blossom', 'celestial'] },
    { type: ['blood', 'blossom', 'celestial'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-blood-blossom-celestial',
  attack: [
    fusionBloodBlossomCelestialBeamVfx,
    fusionBloodBlossomCelestialBindingVfx,
    fusionBloodBlossomCelestialRainVfx,
  ],
  support: [
    {
      name: 'blood-blossom-celestial restoration',
      delivery: 'support',
      impact: fusionBloodBlossomCelestialSupportSprite,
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
    name: 'fusion-blood-blossom-celestial',
    layers: [
      {
        sprite: fusionBloodBlossomCelestialSupportSprite,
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
