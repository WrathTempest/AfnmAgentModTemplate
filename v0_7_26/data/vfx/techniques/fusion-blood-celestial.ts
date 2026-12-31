import { bloodAudio } from '../../audio/combat/blood';
import { sunAudio } from '../../audio/combat/sun';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionBloodCelestialBeamVfx } from '../actions/fusion-blood-celestial-beam';
import { fusionBloodCelestialDrainVfx } from '../actions/fusion-blood-celestial-drain';
import { fusionBloodCelestialRainVfx } from '../actions/fusion-blood-celestial-rain';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionBloodCelestialSupportSprite } from '../sprites/fusion-blood-celestial-support';

export const fusionBloodCelestialVfx: TechniqueVfx = {
  audio: blendCombatAudio(bloodAudio, sunAudio),
  mappings: [
    { type: ['blood', 'celestial'] },
    { type: ['blood', 'celestial'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-blood-celestial',
  attack: [fusionBloodCelestialBeamVfx, fusionBloodCelestialDrainVfx, fusionBloodCelestialRainVfx],
  support: [
    {
      name: 'blood-celestial restoration',
      delivery: 'support',
      impact: fusionBloodCelestialSupportSprite,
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
    name: 'fusion-blood-celestial',
    layers: [
      {
        sprite: fusionBloodCelestialSupportSprite,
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
