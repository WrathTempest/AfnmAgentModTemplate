import { blossomAudio } from '../../audio/combat/blossom';
import { sunAudio } from '../../audio/combat/sun';
import { fistAudio } from '../../audio/combat/fist';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionBlossomCelestialFistConvergeVfx } from '../actions/fusion-blossom-celestial-fist-converge';
import { fusionBlossomCelestialFistGroundChainVfx } from '../actions/fusion-blossom-celestial-fist-ground-chain';
import { fusionBlossomCelestialFistBeamVfx } from '../actions/fusion-blossom-celestial-fist-beam';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionBlossomCelestialFistSupportSprite } from '../sprites/fusion-blossom-celestial-fist-support';

export const fusionBlossomCelestialFistVfx: TechniqueVfx = {
  audio: blendCombatAudio(blossomAudio, sunAudio, fistAudio),
  mappings: [
    { type: ['blossom', 'celestial', 'fist'] },
    { type: ['blossom', 'celestial', 'fist'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-blossom-celestial-fist',
  attack: [
    fusionBlossomCelestialFistConvergeVfx,
    fusionBlossomCelestialFistGroundChainVfx,
    fusionBlossomCelestialFistBeamVfx,
  ],
  support: [
    {
      name: 'Chromatic lotus palm restoration',
      delivery: 'support',
      impact: fusionBlossomCelestialFistSupportSprite,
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
    name: 'fusion-blossom-celestial-fist',
    layers: [
      {
        sprite: fusionBlossomCelestialFistSupportSprite,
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
