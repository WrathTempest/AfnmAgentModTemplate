import { sunAudio } from '../../audio/combat/sun';
import { thunderAudio } from '../../audio/combat/thunder';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionCelestialCloudBeamVfx } from '../actions/fusion-celestial-cloud-beam';
import { fusionCelestialCloudGroundChainVfx } from '../actions/fusion-celestial-cloud-ground-chain';
import { fusionCelestialCloudRainVfx } from '../actions/fusion-celestial-cloud-rain';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionCelestialCloudSupportSprite } from '../sprites/fusion-celestial-cloud-support';

export const fusionCelestialCloudVfx: TechniqueVfx = {
  audio: blendCombatAudio(sunAudio, thunderAudio),
  mappings: [
    { type: ['celestial', 'cloud'] },
    { type: ['celestial', 'cloud'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-celestial-cloud',
  attack: [
    fusionCelestialCloudBeamVfx,
    fusionCelestialCloudGroundChainVfx,
    fusionCelestialCloudRainVfx,
  ],
  support: [
    {
      name: 'celestial-cloud restoration',
      delivery: 'support',
      impact: fusionCelestialCloudSupportSprite,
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
    name: 'fusion-celestial-cloud',
    layers: [
      {
        sprite: fusionCelestialCloudSupportSprite,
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
